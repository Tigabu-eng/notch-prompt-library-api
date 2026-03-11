# Notch Prompt Library API

A production-ready Node.js + Express API that a Custom GPT Action can use to:
- save reusable prompts into Google Sheets
- retrieve saved prompts
- search saved prompts by keyword, tags, or use case
- expose an OpenAPI document for GPT Actions setup

## Features

- Express API with structured validation using Zod
- Google Sheets integration via service account
- Prompt save, list, search, and read endpoints
- OpenAPI spec endpoint for Custom GPT Actions
- Health check endpoint
- Basic pagination and filtering
- Hardened middleware with Helmet, CORS, and centralized error handling

## Project structure

```text
src/
  config/
    env.js
  middleware/
    errorHandler.js
    notFound.js
  routes/
    docs.routes.js
    prompt.routes.js
  services/
    googleSheets.service.js
    promptLibrary.service.js
  utils/
    openapi.js
    validators.js
  app.js
  server.js
```

## 1. Create the Google Sheet

Create a Google Sheet with the following columns in row 1:

| A | B | C | D | E | F |
|---|---|---|---|---|---|
| name | use_case | prompt | tags | added_by | created_at |

Share the sheet with your Google service account email and grant **Editor** access.

## 2. Configure environment variables

Copy `.env.example` to `.env` and update the values.

```bash
cp .env.example .env
```

Required:
- `GOOGLE_SHEETS_SPREADSHEET_ID`
- one Google auth method:
  - `GOOGLE_APPLICATION_CREDENTIALS`, or
  - `GOOGLE_SERVICE_ACCOUNT_JSON`, or
  - `GOOGLE_SERVICE_ACCOUNT_BASE64`

## 3. Install dependencies

```bash
npm install
```

## 4. Run locally

```bash
npm run dev
```

Server starts at:

```text
http://localhost:3000
```

## 5. Endpoints

### Health

```http
GET /health
```

### Save prompt

```http
POST /api/prompts
Content-Type: application/json

{
  "name": "Executive Candidate Outreach",
  "use_case": "Draft outreach to CEO candidates for PE-backed companies",
  "prompt": "Write a concise outreach email to a CEO candidate...",
  "tags": ["executive search", "outreach", "private equity"],
  "added_by": "GPT"
}
```

### List prompts

```http
GET /api/prompts?page=1&pageSize=20
```

### Search prompts

```http
GET /api/prompts/search?q=outreach&tag=private%20equity&page=1&pageSize=10
```

### Get prompt by row number

```http
GET /api/prompts/2
```

### OpenAPI for GPT Actions

```http
GET /openapi.json
```

## 6. Custom GPT Action setup

In your Custom GPT, add an Action using the OpenAPI document exposed by:

```text
https://your-domain.com/openapi.json
```

Or paste the same JSON manually from `/openapi.json`.

## 7. Suggested GPT instruction snippet

Use this inside your Custom GPT instructions:

```text
When a user says “add to library” or asks to save a reusable prompt, call the action to create a prompt library record.

When you need to suggest saved prompts, examples, or reusable prompt patterns, call the search/list prompt actions.

Prefer prompts that best match the current request by use case, tags, and semantic similarity based on the wording.
```

## 8. Deploy

You can deploy this to Render, Railway, Fly.io, Cloud Run, or any Node.js host.

Important for deployment:
- set the environment variables in the hosting dashboard
- avoid committing service-account credentials into the repo
- prefer `GOOGLE_SERVICE_ACCOUNT_JSON` or `GOOGLE_SERVICE_ACCOUNT_BASE64` in production

## 9. Notes

- Google Sheets is being used as a simple persistent store.
- For heavier usage, move to Airtable, Postgres, or a vector database for semantic retrieval.
- This project intentionally keeps storage simple so it works quickly with GPT Actions.
