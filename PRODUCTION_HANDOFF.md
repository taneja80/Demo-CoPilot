# Production Handoff & Developer Guide (Azure Native)

This document is intended for the development team responsible for taking the **AI Adviser Copilot** mockup/MVP and turning it into a production-ready application hosted on **Microsoft Azure**.

## 1. Architecture Overview
The scalable production architecture should leverage Azure PaaS services to minimize management overhead.

- **Frontend/Backend**: Azure App Service (Linux Plan recommended).
- **Database**: Azure Database for PostgreSQL (Flexible Server).
- **Authentication**: Microsoft Entra ID (formerly Azure AD).
- **AI/LLM**: Azure OpenAI Service (Private networking).
- **Search**: Azure AI Search (with Indexer for SharePoint/Blob).

## 2. Critical Transition Steps

### A. Database Implementation (Azure PostgreSQL)
The current `server/storage.ts` uses an in-memory Map.
- **Action**:
    1.  Provision **Azure Database for PostgreSQL (Flexible Server)**.
    2.  Set `DATABASE_URL` in the App Service Application Settings.
    3.  Run migrations using `npm run db:push` (Drizzle Kit) as part of the CD pipeline.
    4.  Refactor `storage.ts` to implement `IStorage` using Drizzle ORM connected to the real DB.

### B. Authentication (Entra ID)
The MVP uses basic components. Production requires enterprise-grade security.
- **Action**:
    1.  Register an App in **Microsoft Entra ID**. Create Client Secret.
    2.  Use `passport-azure-ad` (OIDC strategy) in `server/auth.ts` (to be created).
    3.  Frontend: Use MSAL (Microsoft Authentication Library) for React if a pure SPA flow is desired, or stick to server-side auth flow.
    4.  Middleware: Protect `/api/*` routes with `passport.authenticate('oauth-bearer', ...)`.

### C. DORA Integration (Azure AI Search)
DORA requires a semantic search engine.
- **Action**:
    1.  Provision **Azure AI Search**.
    2.  Use the "Import Data" wizard to point to the Azure Blob Container or SharePoint site where Research PDFs are stored.
    3.  Update the backend proxy (`server/dora.ts`) to query the Azure AI Search Index using the SDK `@azure/search-documents`.
    4.  (Optional) Use **Azure OpenAI** "On Your Data" feature for a direct chat-over-doc experience.

## 3. Azure Infrastructure Setup
Use Bicep or Terraform to provision:

| Service | SKU Recommendation | Purpose |
| :--- | :--- | :--- |
| **App Service Plan** | P1v3 | Host the Node.js app with auto-scale. |
| **Azure SQL / Postgres** | Burstable B2s (Dev) / General Purpose (Prod) | Relational data (Clients, Portfolios). |
| **Azure OpenAI** | S0 (Standard) | GPT-4 deployment for "Financial Engine" and "DORA". |
| **Azure AI Search** | Basic | Indexing research documents. |
| **Storage Account** | Standard_LRS | Storing raw PDF documents and logic app triggers. |

## 4. Scalability & Security
- **Private Endpoints**: Use Azure Private Link to connect App Service to Postgres and OpenAI securely, forcing traffic over the Azure backbone, not the public internet.
- **Key Vault**: Store `OPENAI_API_KEY`, `DATABASE_URL`, and `DORA_API_KEY` in **Azure Key Vault** and reference them in App Service Configuration.

## 5. Development Workflow
1.  **Repo**: GitHub (or Azure DevOps Repos).
2.  **CI/CD**: GitHub Actions to build docker image -> push to Reference **Azure Container Registry (ACR)** -> Deploy to App Service.
3.  **Local Dev**: Developers should use the `.env` configuration (as defined in `DEMO_GUIDE.md`) but point to a dev instance of Azure Postgres if needed.

---
*Created by the AI Adviser Copilot Prototyping Team*
