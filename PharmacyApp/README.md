# ABC Pharmacy — Medicine Management SPA

## Tech Stack
- **Backend:** ASP.NET Core 10 Web API
- **Frontend:** Vanilla JavaScript SPA (single `index.html`)
- **Storage:** JSON files (`Data/medicines.json`, `Data/sales.json`)

## How to Run

### Step 1 — Restore & Build
```bash
cd PharmacyApp
dotnet build
```

### Step 2 — Run
```bash
dotnet run
```
The app starts on `http://localhost:5000` (or the port shown in the terminal).

### Step 3 — Open in Browser
Navigate to `http://localhost:5000` — the SPA loads automatically.

---

## Features
| Feature | Details |
|---|---|
| View medicines | Grid with all attributes except Notes |
| Color indicators | 🔴 Red = expiring ≤ 30 days, 🟡 Yellow = stock < 10 |
| Search | Real-time filter by medicine name |
| Add medicine | Modal form with validation |
| Edit medicine | Inline edit via modal |
| Delete medicine | Confirmation dialog |
| Record sale | Deducts stock, stores sale record |
| View sales | Sorted by newest first |
| Stats dashboard | Total, expiring soon, low stock, total items |

## Project Documentation Files

### CLAUDE.md — AI Assistant Instructions
`CLAUDE.md` is a guidance file written specifically for AI coding assistants (Claude Code, GitHub Copilot, Cursor, etc.). It contains everything an AI needs to work correctly in this codebase without making architectural mistakes:

- **Repository layout** — where every file lives and what it does
- **Architecture summary** — how the backend, frontend, and storage layer connect
- **Coding rules** — explicit DOs and DON'Ts (e.g. keep file I/O inside `JsonDataStore`, use `decimal` for money, use `DateTime.UtcNow` only)
- **API contract** — all routes, request bodies, and expected responses
- **Data models** — field names, types, and constraints for `Medicine` and `SaleRecord`
- **Business logic rules** — ID auto-increment, sale validation, stock deduction, price snapshot, and seed data behaviour
- **Frontend conventions** — how state, routing, and CSS alert classes work in `index.html`
- **Common AI tasks** — step-by-step guides for adding fields, endpoints, or switching to a real database

> If you are an AI assistant working in this repo, read `CLAUDE.md` first.

---

### project_overview.md — Human-Readable Project Docs
`project_overview.md` is a comprehensive reference document aimed at developers and stakeholders. It covers:

- **What the app does** — plain-English description of every feature
- **Tech stack table** — technology choices with rationale
- **System architecture diagram** — ASCII diagram showing Browser → Controllers → JsonDataStore → JSON files
- **Data models** — full field-by-field tables for `Medicine` and `SaleRecord`
- **API endpoints** — all routes with request/response details
- **Business rules** — numbered list of rules enforced server-side
- **How to run** — prerequisites, build, run, and hot-reload commands
- **Project structure** — annotated directory tree
- **Known limitations** — concurrency, auth, scalability gaps and their impact
- **Suggested AI-powered improvements** — ideas for smart search, demand forecasting, natural-language queries, and more
- **Non-AI roadmap** — planned upgrades (SQLite, auth, customer entity, tests, Docker, CSV export)

---

## API Endpoints
| Method | URL | Description |
|---|---|---|
| GET | /api/medicines | List all (supports `?search=`) |
| GET | /api/medicines/{id} | Get one |
| POST | /api/medicines | Add new |
| PUT | /api/medicines/{id} | Update |
| DELETE | /api/medicines/{id} | Delete |
| GET | /api/sales | List all sales |
| POST | /api/sales | Record a sale |
