# Conversational SQL Query Generator

![Conversational SQL Query Generator Preview](./assets/preview.svg)

> **Data & NL2SQL AI (MAJOR PROJECT 07)** · Part of the [BHOWMAVERSE](https://github.com/bhowmay-tech/bhowmaverse) Project Ecosystem by **Gagan Sai Sarva Bhowma**.

## Problem Statement

Non-technical teammates struggle to translate plain-English analytics questions into correct, safe SQL queries.

## Solution

Compiles natural-language questions against an introspected relational schema (projects, deployments, users), enforces strict read-only SELECT safety, and executes generated SQL against live in-memory tables.

## Key Features

- Schema-aware natural language → SQL compiler
- Read-only SQL safety guard blocking DROP/DELETE/UPDATE
- Live in-memory relational execution engine
- Instant formatted result table & generated SQL explanation
- Zero external DB setup required (PostgreSQL-compatible SQL)

## Architecture

```mermaid
flowchart LR
  UI["Interactive Web UI (HTML/CSS/JS)"] --> API["Node.js REST API (server.mjs)"]
  API --> ENGINE["Core Engine (src/engine.mjs)"]
  ENGINE --> DEMO["Deterministic Local Demo / Algorithmic Mode"]
  ENGINE -. Optional env key .-> EXT["External AI API (Optional)"]
```

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for module responsibilities and extension points.

## Tech Stack

- **Node.js**
- **NL2SQL Compiler**
- **Read-Only Safety Guard**
- **REST API**
- **HTML/CSS/JS**

## Getting Started

### Prerequisites
- Node.js **18+** (zero external npm install required — runs natively using Node built-ins)

### Installation & Run

```bash
git clone https://github.com/bhowmay-tech/conversational-sql-generator.git
cd conversational-sql-generator
cp .env.example .env   # optional — demo/algorithmic mode works out of the box
npm start
```

Open **http://localhost:4207** in your browser.

### Run Automated Tests

```bash
npm test
```

## Environment Variables (Optional)

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP server port | `4207` |
| `AI_API_KEY` | Optional external AI API key for enhanced synthesis | _(not set — local engine active)_ |

> Never commit `.env` files or API keys.

## License

MIT License — see [LICENSE](./LICENSE).
