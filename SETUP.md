# Setup Guide: Riskguard Insurance Agent

Follow these steps to get the Riskguard Internal Assistant up and running on your local machine.

## Prerequisites

1.  **n8n**: A running n8n instance (Local or Cloud).
2.  **Supabase**: A Supabase project with a `documents` table configured for vector search (using the same schema as the LeadGen project).
3.  **API Keys**:
    - OpenAI API Key (for both the Chat Model and Embeddings).

## Step 1: Import n8n Workflow

The workflow logic is contained in `Riskguard Insurance Agent.json` at the project root.

### Option A: Via REST API (Recommended)

#### For Windows (PowerShell):
```powershell
curl.exe -X POST http://localhost:5678/api/v1/workflows `
  -H "X-N8N-API-KEY: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI3MjNmODA3Yi1mZTcyLTRmOWYtYjdiOC05M2NkNDVlMzFmZjgiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwianRpIjoiMWY4OWIxYjEtZjViYS00YzVlLTk0MTItMWUwNDBkMDBiYTRhIiwiaWF0IjoxNzc3ODAwNjMzfQ.H14NAZO5gry3YO8UYciSV8a_98uXGvs1RgnXP7wIWAM" `
  -H "Content-Type: application/json" `
  -d "@../Riskguard Insurance Agent.json"
```

#### For Mac/Linux (Bash):
```bash
curl -X POST http://localhost:5678/api/v1/workflows \
  -H "X-N8N-API-KEY: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI3MjNmODA3Yi1mZTcyLTRmOWYtYjdiOC05M2NkNDVlMzFmZjgiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwianRpIjoiMWY4OWIxYjEtZjViYS00YzVlLTk0MTItMWUwNDBkMDBiYTRhIiwiaWF0IjoxNzc3ODAwNjMzfQ.H14NAZO5gry3YO8UYciSV8a_98uXGvs1RgnXP7wIWAM" \
  -H "Content-Type: application/json" \
  -d @"../Riskguard Insurance Agent.json"
```

### Option B: Manual Import

1.  Open your n8n dashboard.
2.  Go to **Workflows**.
3.  Click **Add Workflow** (top right) -> **Import from File**.
4.  Select `Riskguard Insurance Agent.json` from the project root.
5.  Click **Save**.

## Step 2: Configure Credentials

The workflow expects credentials with the following names:
- `Supabase account` — Supabase API (Host = your project URL, Service Role Secret = the `service_role` JWT)
- `OpenAI Bell` — OpenAI API key (used for both the Chat Model and Embeddings)

If your credentials have different names, open the workflow in n8n and update the credential selection in each node. The nodes that need credentials are:

| Node | Credential |
|---|---|
| OpenAI Chat Model | OpenAI (`OpenAI Bell`) |
| Embeddings OpenAI (Tool) | OpenAI (`OpenAI Bell`) |
| Embeddings OpenAI (Search) | OpenAI (`OpenAI Bell`) |
| Embeddings OpenAI (Upload) | OpenAI (`OpenAI Bell`) |
| OpenAI Chat Model (TG) | OpenAI (`OpenAI Bell`) |
| Embeddings OpenAI (TG) | OpenAI (`OpenAI Bell`) |
| KB Vector Store (Tool) | Supabase (`Supabase account`) |
| Search Supabase | Supabase (`Supabase account`) |
| Supabase Insert | Supabase (`Supabase account`) |
| KB Vector Store (TG) | Supabase (`Supabase account`) |
| Telegram Trigger | Telegram (`Telegram Bot (Riskguard)`) |
| Send Telegram Message | Telegram (`Telegram Bot (Riskguard)`) |
| Send Error Message | Telegram (`Telegram Bot (Riskguard)`) |

## Step 3: Activate Workflow

Once imported and configured:
1.  Open the workflow in n8n.
2.  Toggle the **Active** switch in the top right corner.

## Step 4: Run the Web App

From the project root, start a local web server:

```bash
cd riskguard-agent
python -m http.server 8890
```

Open your browser to [http://localhost:8890](http://localhost:8890).

## Step 5: Initial Ingestion

1.  Navigate to the **Upload** page.
2.  Verify the Webhook URL is `http://localhost:5678/webhook/rg-upload-document`.
3.  Drag and drop the files from `riskguard-agent/data/`.
4.  Select the appropriate category for each and click **Process & Upload**.

---
## Step 5.5: Telegram Bot Setup

### A. Create the Bot via BotFather
1. Open Telegram and search for **[@BotFather](https://t.me/BotFather)**.
2. Send `/newbot` and follow the prompts:
   - **Name**: `RiskguardBot`
   - **Username**: e.g. `@riskguard_ins_bot` (must end in `bot`)
3. Copy the **Bot Token** that BotFather gives you.

### B. Add Credential in n8n
1. In n8n, go to **Credentials** → **Add Credential** → search `Telegram`.
2. Paste the Bot Token.
3. Name it exactly: `Telegram Bot (Riskguard)`
4. Save.

### C. Map Credential in the Workflow
After importing the workflow, n8n will flag the three Telegram nodes with a missing credential. Select `Telegram Bot (Riskguard)` for each of:
- `Telegram Trigger`
- `Send Telegram Message`
- `Send Error Message`

### D. Activate & Test
1. Activate the workflow.
2. Open Telegram and start a chat with your bot (`@riskguard_ins_bot`).
3. Send a question like: *"What do I need for a Fire Insurance quote?"*

> **Note**: The Telegram Trigger requires n8n to be publicly accessible (cloud-hosted). The webhook URL is registered automatically when the workflow is activated.

---
## Troubleshooting

### "Column 'embedding' does not exist" in Supabase
If you get an error saying the `embedding` column is missing, run this fix in your Supabase SQL Editor:

```sql
create extension if not exists vector;
alter table documents add column if not exists embedding vector(1536);
```

### Webhook returns 404 or "Not Found"
Ensure the workflow is **Active** in n8n. If testing locally without activating, use `/webhook-test/` instead of `/webhook/` in the URL.

### "Failed to fetch" in the Browser
Ensure your local n8n is running and that **CORS** is allowed (set `allowedOrigins: "*"` in the Webhook node options).

---
**Note**: To test locally while the workflow is in "Test" mode (not active), change the webhook paths to `webhook-test` instead of `webhook`.
