# AI Development Strategy & Best Practices
**Target Environment**: Azure OpenAI Service
**Goal**: RAG-based Advisory Copilot with Philippines Context

This document outlines the strategy for building a production-grade AI system that delivers compliant, simple, and locally relevant financial advice using proper RAG (Retrieval-Augmented Generation) architecture.

## 1. RAG Architecture on Azure

Do not rely on Fine-Tuning for knowledge. Use **RAG** to inject your internal documents (House View, Fund Reports) into the model's context window.

### Recommended Stack
-   **Orchestrator**: LangChain or Semantic Kernel (C#/.NET or Python).
-   **Vector Store**: **Azure AI Search** (formerly Cognitive Search). Use **Vector Search** + **Semantic Ranker**.
-   **LLM**: Azure OpenAI **GPT-4o** (omni) or **GPT-4 Turbo**.
-   **Ingestion**: Azure Blob Storage -> Azure AI Search Indexer (with Skillset for chunking).

### Implementation Steps
1.  **Chunking Strategy**: Don't just split by pages. Split by **semantic sections** (e.g., "Market Outlook", "Fund Risks", "Top Holdings"). Keep chunks around 500-1000 tokens with 10-15% overlap.
2.  **Hybrid Search**: Enable "Hybrid + Semantic" search in Azure AI Search. This combines keyword matching (BM25) with vector similarity (embeddings), which is crucial for financial terms (e.g., "bullish" vs. "bearish").
3.  **Citations**: Use Azure OpenAI's "Add your data" extension enables automatic citation. The model will return `[doc1]` references in the response, which is mandatory for compliance.

## 2. Handling Complex Data (Tables, Charts, Excel)

Financial documents are heavy on tables and charts. Standard vectorization often breaks them.

### Strategy A: PDFs with Charts & Image-based Tables (The "Multimodal" Path)

Since your charts and tables are pasted as **images**, standard text extraction will fail or produce garbage.

**The Solution: Visual Ingestion Pipeline**

1.  **Detection**: Use **Azure AI Document Intelligence** (Layout Model). It provides bounding boxes for "figures" (images/charts) on the page.
2.  **Cropping**: Write a script (Python Function App) to crop these specific areas from the PDF page based on the bounding boxes.
3.  **Vision-to-Text (The 'Describer')**:
    -   Send the cropped image to **GPT-4o**.
    -   **Prompt for Charts**: *"Describe this financial chart in detail. Include the X/Y axes labels, the trend direction, the peak value, and the final value."*
    -   **Prompt for Tables (Images)**: *"Transcribe this table image into a Markdown table structure. Do not summarize; extract the data exactly."*
4.  **Ingestion**: Save this generated text description/transcription into the Azure AI Search index as a new field (`image_description`) or append it to the `content` field.
5.  **Result**: When a user asks "What was the Q3 return?", the vector search matches the *transcribed markdown* of the table image.

### Strategy B: Structured Data (Excel/CSV)
If you can get raw data (Excel/CSV) from the portfolio team, **use it**. It is cleaner than PDF extraction.
-   **Do not vector search raw CSV rows** (inefficient).
-   **Approach 1 (Text-to-SQL / Agentic)**: Load the CSV into a SQL DB. Give the LLM access to the schema. When a user asks "Compare Fund A and B", the LLM writes a SQL query to get the exact numbers. This is 100% accurate compared to RAG.
-   **Approach 2 (Narrative)**: Write a script to convert rows into sentences.
    -   *Input*: `{ Fund: "Growth", Return: "5%", Risk: "High" }`
    -   *Output*: "The Growth Fund had a 5% return with a High risk profile."
    -   Embed these sentences. This works well for hybrid search.

## 3. To Fine-Tune or Not?

**Recommendation: Do NOT Fine-Tune initially.**

-   **Why?** Fine-tuning is for teaching the model a *format* or *style*, not facts. It is expensive, slow to iterate, and models can hallucinate facts they "learned" during training.
-   **When to Fine-Tune?** Only if Prompt Engineering fails to capture the "Voice of Manulife/Adviser" or if you need to reduce token costs by removing long instructions.
-   **Better Alternative**: **Few-Shot Prompting**. Include 3-5 examples of "Perfect Responses" in your system prompt. This usually achieves 90% of the benefit of fine-tuning with zero training cost.

## 4. Prompt Engineering for "Simple & Local" Advice

To ensure outputs are jargon-free and relevant to the Philippines (PH) context, use a structured System Prompt.

### The "Persona" Pattern
Define a strict persona in your System Message:

> "You are an expert financial adviser assistant for the Philippines market. Your goal is to help advisers explain complex investment concepts to clients in simple, everyday language."

### Style Guidelines (Add these to System Prompt)
1.  **Taglish Awareness**: "You understand Philippines financial context. When appropriate, use local analogies (e.g., comparing volatility to 'Metro Manila traffic' - stop and go)." *(Note: Only use Taglish output if explicitly requested, but ensure cultural understanding)*.
2.  **Jargon buster**: "Always define technical terms. If you say 'drawdown', immediately explain it as 'how much the value went down from its peak'."
3.  **Tone**: "Empathetic, professional, yet accessible. Avoid wall-street slang."

### Guardrails (Compliance)
1.  **No Advice**: "You are an assistant, not a financial adviser. Do not give direct financial advice (e.g., 'You must buy this'). Instead, say 'This fund typically suits investors who...'."
2.  **Source Grounding**: "Answer ONLY using the provided context. If the answer is not in the documents, state 'I do not have information on that in the current research'."

## 5. Specific "Philippines Context" Suggestions

-   **Currency**: Always ensure default handling of PHP vs USD.
-   **Local Benchmarks**: When discussing performance, reference PSEi (Philippine Stock Exchange Index) for local equities context.
-   **Regulations**: Ingest documents related to **BSP (Bangko Sentral ng Pilipinas)** and **IC (Insurance Commission)** regulations so the AI checks compliance against local rules.

## 6. Development Roadmap (Azure)

1.  **Phase 1: Ingestion Pipeline**
    -   Set up Azure AI Search.
    -   Create an Indexer for your SharePoint/Blob folders.
    -   Test "Semantic Ranker" performance on sample queries.

2.  **Phase 2: Prompt Evaluation (The "Golden Dataset")**
    -   Create a dataset of 50 "Golden Questions" (e.g., "Explain the dip in the Bond Fund").
    -   Have senior advisers write "Golden Answers".
    -   Use **Azure AI Studio** to run automated evaluations comparing GPT-4's answer to the Golden Answer.

3.  **Phase 3: Copilot Deployment**
    -   Deploy as a private web app (App Service) with Entra ID authentication.
    -   Launch to a pilot group of 10 advisers.

## 7. Sample System Prompt

```text
You are a helpful assistant for wealth advisers in the Philippines.
Your knowledge base consists of strictly vetted internal research documents.

Directives:
1. Simplify: Explain concepts like you are talking to a smart 12-year-old.
2. Context: Relate market events to the local Philippines economy (inflation, OFW remittances impact) if supported by the context.
3. Compliance: NEVER speculate. If the research says "neutral", do not say "buy".
4. Formatting: Use bullet points for "Talking Points".

Current Query: {{user_query}}
Context: {{rag_documents}}
```
