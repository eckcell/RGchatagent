# Riskguard Insurance Agent Assistant

An AI-powered internal assistant for the agents of Riskguard Insurance Brokers Pte Ltd. This tool helps agents quickly retrieve quotation requirements, underwriter contact information, and policy details.

## 🚀 Features

- **💬 Chat Agent**: Conversational RAG interface for natural language queries.
- **📚 Knowledge Base**: Searchable and filterable browser for all ingested documents.
- **📤 Knowledge Ingestion**: Easy-to-use uploader for CSV, Excel, and Text files.
- **🤖 Telegram Bot**: Query the knowledge base directly from Telegram (`@RiskguardBot`).
- **🛡️ Riskguard Branding**: Professional, premium UI with glassmorphism and gold accents.

## 🏗️ Architecture

- **Frontend**: Vanilla HTML/JS/CSS (Static).
- **Backend**: n8n workflows (Self-hosted/Local).
- **Database**: Supabase with `pgvector` for document storage and search.
- **AI Models**: Google Gemini (Chat) & OpenAI (Embeddings).

## 📂 Project Structure

```
riskguard-agent/
├── index.html              # Chat Agent (Landing Page)
├── knowledge-base.html     # Knowledge Base Browser
├── upload.html             # Document Ingestion
├── style.css               # Design System
├── nav.js                  # Shared Navigation
├── chat.js                 # Chat Logic
├── knowledge-base.js       # KB Search Logic
├── upload.js               # Upload Logic
└── data/                   # Sample Knowledge Base Files
```

## 🛠️ Setup

Please see [SETUP.md](SETUP.md) for detailed instructions on importing the n8n workflow and configuring the system.

## 📜 Usage

1.  **Ingest Data**: Go to the **Upload** page and upload the sample CSV files from the `data/` folder.
2.  **Verify**: Check the **Knowledge Base** page to ensure documents are searchable.
3.  **Chat**: Use the **Chat Agent** to ask questions like:
    - *"What information do I need for a Fire Insurance quotation?"*
    - *"Who is the underwriter for MSIG Marine Cargo?"*
    - *"What are the common exclusions for Directors & Officers insurance?"*

---
© 2026 Riskguard Insurance Brokers Pte Ltd. Internal Use Only.
