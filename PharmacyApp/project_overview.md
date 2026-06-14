# Project Overview — ABC Pharmacy App

## What This App Does

ABC Pharmacy is a **lightweight medicine inventory and sales management system**
built for small, single-user pharmacies. A pharmacist can:

- Browse and search the medicine catalogue
- Get instant visual alerts for medicines expiring soon or running low on stock
- Add, edit, or remove medicines
- Record a sale (automatically deducts stock and snapshots the price)
- View all past sales sorted by newest first
- See a live stats dashboard (total medicines, expiring soon, low stock, total items)

Everything runs in a single browser tab — no login, no installation beyond `dotnet run`.

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Backend | ASP.NET Core 10 Web API | Fast, cross-platform, minimal boilerplate |
| Frontend | Vanilla JS SPA (single `index.html`) | Zero build tooling, easy to modify |
| Storage | JSON files on disk | Simple, portable, no DB server needed |
| Styling | Custom CSS (Inter font, CSS variables) | Lightweight, no framework dependency |

---

## System Architecture

```
┌────────────────────────────────────────────┐
│          Browser (index.html)              │
│   Vanilla JS · fetch() · DOM manipulation │
└────────────┬───────────────────────────────┘
             │  HTTP / JSON  (relative /api/*)
┌────────────▼───────────────────────────────┐
│       ASP.NET Core 10 Host (Program.cs)    │
│  ┌─────────────────┐ ┌──────────────────┐  │
│  │MedicinesController│ │SalesController  │  │
│  │ GET/POST/PUT/DELETE│ │ GET / POST     │  │
│  └────────┬────────┘ └────────┬─────────┘  │
│           └────────┬──────────┘            │
│        ┌───────────▼──────────┐            │
│        │    JsonDataStore     │            │
│        │    (Singleton)       │            │
│        │ • ID auto-increment  │            │
│        │ • Stock validation   │            │
│        │ • Price snapshot     │            │
│        │ • Seed on first run  │            │
│        └──────┬──────┬────────┘            │
└───────────────┼──────┼─────────────────────┘
                │      │
     ┌──────────▼─┐  ┌─▼──────────┐
     │medicines   │  │sales       │
     │.json       │  │.json       │
     └────────────┘  └────────────┘
```

---

## Data Models

### Medicine
| Field | Type | Notes |
|---|---|---|
| `Id` | `int` | Auto-assigned by server |
| `FullName` | `string` | e.g. "Paracetamol 650mg" |
| `Brand` | `string` | e.g. "GSK" |
| `Notes` | `string` | Storage instructions, usage notes |
| `ExpiryDate` | `DateTime` | UTC; red alert if ≤ 30 days away |
| `Quantity` | `int` | Yellow alert if < 10 |
| `Price` | `decimal` | Per-unit price in store currency |

### SaleRecord
| Field | Type | Notes |
|---|---|---|
| `Id` | `int` | Auto-assigned by server |
| `MedicineId` | `int` | FK → Medicine.Id |
| `MedicineName` | `string` | Snapshot at time of sale |
| `QuantitySold` | `int` | Units sold |
| `PriceAtSale` | `decimal` | Snapshot at time of sale |
| `TotalAmount` | `decimal` | `PriceAtSale × QuantitySold` |
| `SaleDate` | `DateTime` | Set server-side (UTC) |
| `CustomerName` | `string` | Free-text; no customer entity yet |

---

## API Endpoints

### Medicines — `/api/medicines`

```
GET    /api/medicines              → list all medicines
GET    /api/medicines?search=xyz   → filter by name (case-insensitive)
GET    /api/medicines/{id}         → get single medicine
POST   /api/medicines              → add medicine (server assigns Id)
PUT    /api/medicines/{id}         → update medicine
DELETE /api/medicines/{id}         → remove medicine
```

### Sales — `/api/sales`

```
GET    /api/sales                  → list all sales (newest first in UI)
POST   /api/sales                  → record a sale
                                     → 400 if stock insufficient or medicine not found
```

---

## Business Rules

1. **Stock check before sale**: Sale is rejected if `Quantity < QuantitySold`.
2. **Atomic stock deduction**: Stock is deducted and the sale record is written in the same `AddSale()` call.
3. **Immutable price snapshot**: `PriceAtSale` and `TotalAmount` are always calculated server-side — the client value is ignored.
4. **Expiry alert**: UI flags medicines where `ExpiryDate` is within 30 days (🔴 red row).
5. **Low stock alert**: UI flags medicines where `Quantity < 10` (🟡 yellow row).
6. **Seed data**: On first run, 7 medicines are created automatically — including some near-expiry and low-stock items to demonstrate alerts immediately.

---

## How to Run

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download)

### Steps

```bash
# 1. Clone / extract the project
cd PharmacyApp

# 2. Build
dotnet build

# 3. Run
dotnet run

# 4. Open browser
# http://localhost:5000
```

For development with hot reload:

```bash
dotnet watch run
```

Data files (`medicines.json`, `sales.json`) are created automatically in `Data/`
on first run.

---

## Project Structure

```
PharmacyApp/
├── Controllers/
│   ├── MedicinesController.cs
│   └── SalesController.cs
├── Data/
│   ├── JsonDataStore.cs        ← all persistence + business logic
│   ├── medicines.json          ← auto-created
│   └── sales.json              ← auto-created
├── Models/
│   ├── Medicine.cs
│   └── SaleRecord.cs
├── wwwroot/
│   └── index.html              ← entire frontend
├── Program.cs                  ← host + DI setup
├── appsettings.json
├── PharmacyApp.csproj
├── CLAUDE.md                   ← AI assistant instructions
└── project_overview.md         ← this file
```

---

## Known Limitations

| Area | Current State | Impact |
|---|---|---|
| **Concurrency** | No locking on JSON file writes | Safe for single user only |
| **Authentication** | None | Anyone with network access can modify data |
| **Customers** | Free-text name only, no entity | No purchase history per customer |
| **Audit trail** | None | No record of who changed what or when |
| **Scalability** | Full file read on every request | Fine up to ~10,000 records |
| **Error handling** | Basic (400/404 only) | No detailed validation messages on frontend |

---

## Suggested AI-Powered Improvements

> See `CLAUDE.md` for implementation guidance on each of these.

### 🔍 Smart Search & Drug Interaction Alerts
Use an AI model to check if two medicines being sold together have known interactions,
and warn the pharmacist before completing the sale.

### 📦 Demand Forecasting
Feed historical `SaleRecord` data to a forecasting model (or Claude API) to predict
when a medicine will run out of stock, so reorders happen before a stockout.

### 🧾 Auto-generated Prescriptions / Receipts
Use an LLM to generate a natural-language receipt or patient-friendly summary of
what was purchased, dosage reminders, and storage instructions from the `Notes` field.

### 💬 Natural Language Query Interface
Let the pharmacist ask questions like _"Which medicines expire this month?"_ or
_"How many units of Paracetamol did we sell last week?"_ using a Claude-powered
chat widget instead of navigating the UI.

### 🔔 Intelligent Reorder Suggestions
When stock drops below a threshold, an AI agent drafts a reorder email to the
supplier, pre-filled with medicine name, brand, suggested quantity (based on sales
velocity), and urgency level.

---

## Roadmap (Non-AI)

- [ ] Replace JSON storage with SQLite (EF Core)
- [ ] Add ASP.NET Core Identity for login
- [ ] Add `Customer` entity + purchase history
- [ ] Add unit tests (xUnit + Moq)
- [ ] Docker support
- [ ] Export sales report to CSV/Excel
