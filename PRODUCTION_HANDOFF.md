# Production Handoff & Developer Guide (iFUNDS on Azure)

This document is the **definitive guide** for the IT and AI teams to take the **AI Adviser Copilot** from prototype to production on the **iFUNDS** platform.

## 1. High-Level Architecture

The application is an **Advisory Front-End** that consumes data from the Enterprise Data Lake (EDL) and powers AI interactions via Azure OpenAI.

| Component | Technology | Source / Integration Point |
| :--- | :--- | :--- |
| **Hosting Platform** | **iFUNDS** (Agent Platform) | Hosted as a Micro Frontend or Containerized App on Azure App Service. |
| **Authentication** | **SSO / OIDC** | Must integrate with iFUNDS existing Identity Provider (Entra ID). |
| **Core Data (KPIs, CRM)** | **ADLS Gen2 (EDL)** | Customer profiles, AUM, holdings, transaction history. |
| **Unstructured Data** | **MongoDB / Azure Search** | Research PDFs, Meeting Notes, Chat History (DORA). |
| **AI Model** | **Azure OpenAI** | GPT-4o for generation, deployed in private VNET. |

---

## 2. Data Integration Strategy

### A. Customer & Portfolio Data (ADLS Gen2 via EDL)
**Source**: Azure Data Lake Storage Gen2 (Parquet/Delta Tables).
**Challenge**: The app needs sub-second response times, which raw ADLS access may not provide.
**Recommended Pattern**:
1.  **Ingestion Layer**: Azure Synapse or Databricks pipelines read from EDL.
2.  **Serving Layer**: Hydrate a high-performance **PostgreSQL** or **Cosmos DB** instance with daily snapshots of Client/Portfolio data.
3.  **Real-time Layer**: For "Live Balance", use API calls to the Core Banking/Admin System if EDL is T-1.

### B. AI Knowledge Base (MongoDB & Azure AI Search)
**Source**: Internal Research, Fund Fact Sheets, Analyst Views.
**Implementation**:
1.  **Vector Store (Azure AI Search)**: Indexing PDF/Docs for RAG.
2.  **Operational Store (MongoDB)**:
    *   Storing User Sessions / Chat History.
    *   Caching "AI Summary" outputs to avoid re-generating expensive tokens for every page load.
    *   Storing "Draft" financial plans before they are committed to the core system.

---

## 3. Integration with iFUNDS (Trade Execution)
**Objective**: "Frictionless Portfolio Execution"

To achieve 1-click execution from the Copilot:
1.  **Deep Link / API Handshake**: The Copilot must be able to construct a "Trade Basket" payload.
2.  **Execution Hook**:
    ```typescript
    // Example Payload to iFUNDS Execution API
    POST /ifunds/api/v1/trade/validate
    {
      "clientId": "8829-XJ",
      "orders": [
        { "isin": "US0000000001", "action": "BUY", "amount": 50000, "currency": "USD" },
        { "isin": "US0000000002", "action": "SELL", "amount": 10000, "currency": "USD" }
      ],
      "origin": "AI_ADVISER_COPILOT"
    }
    ```
3.  **Context Switching**: If deep integration isn't possible initially, use authenticated Deep Links to pre-fill the iFUNDS trade screen.

---

## 4. Security & Environment Variables

The codebase must be updated to support environment-specific config. Currently mocked in `server/`.

**Required Environment Variables**:
```bash
# Core
NODE_ENV=production
PORT=8080

# Database
DATABASE_URL=postgres://user:pass@prod-db.postgres.database.azure.com:5432/copilot
MONGODB_URI=mongodb+srv://user:pass@prod-cluster.mongocluster.cosmos.azure.com

# AI Services
AZURE_OPENAI_API_KEY=...
AZURE_OPENAI_ENDPOINT=...
AZURE_SEARCH_ENDPOINT=...
AZURE_SEARCH_KEY=...

# Identity
AZURE_AD_CLIENT_ID=...
AZURE_AD_TENANT_ID=...
IFUNDS_API_BASE_URL=...
```

## 5. Next Steps for IT Team

1.  **Provision Resources**: Create the Azure RG containing App Service, Postgres, and AI Search.
2.  **Pipeline Setup**: Connect this repo to Azure DevOps/GitHub Actions.
3.  **Data Wiring**:
    *   Replace `server/storage.ts` with real Drizzle ORM implementation pointing to Postgres.
    *   Implement `server/services/edlService.ts` to fetch from ADLS/Synapse.
4.  **Containerize**: Ensure `Dockerfile` is optimized for the iFUNDS hosting environment.
