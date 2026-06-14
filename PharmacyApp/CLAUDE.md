# CLAUDE.md — ABC Pharmacy App

> This file tells AI coding assistants (Claude Code, GitHub Copilot, Cursor, etc.)
> everything they need to know to work effectively in this codebase.
> Keep this file updated as the project evolves.

---

## Project Identity

| Field | Value |
|---|---|
| **App name** | ABC Pharmacy — Medicine Management SPA |
| **Purpose** | Inventory management + sales recording for a small pharmacy |
| **Stack** | ASP.NET Core 10 Web API · Vanilla JS SPA · JSON file storage |
| **Runtime** | .NET 10 |
| **Language** | C# 13 (backend) · ES2022 JavaScript (frontend, no build step) |
| **Platform** | Cross-platform (Windows / macOS / Linux) |

---

## Repository Layout

```
PharmacyApp/
├── Controllers/
│   ├── MedicinesController.cs   # CRUD for medicines — GET, POST, PUT, DELETE
│   └── SalesController.cs       # Sales — GET all, POST new sale
├── Data/
│   ├── JsonDataStore.cs         # ALL persistence logic lives here (singleton)
│   ├── medicines.json           # Auto-created on first run, seeded with 7 items
│   └── sales.json               # Auto-created on first run, starts empty
├── Models/
│   ├── Medicine.cs              # Id, FullName, Brand, Notes, ExpiryDate, Quantity, Price
│   └── SaleRecord.cs            # Id, MedicineId, MedicineName, QuantitySold, PriceAtSale, TotalAmount, SaleDate, CustomerName
├── wwwroot/
│   └── index.html               # Entire frontend — single HTML file, no build tooling
├── Program.cs                   # Host setup: CORS, static files, DI, routing
├── appsettings.json
├── appsettings.Development.json
└── PharmacyApp.csproj
```

---

## Architecture in One Paragraph

The app is a **single-binary** ASP.NET Core host that serves both a REST API and a
static SPA from the same process. `Program.cs` wires up three things: CORS
(allow-all for local dev), static files (serves `wwwroot/index.html`), and
controller routing (`/api/*`). All data logic lives in `JsonDataStore`, registered
as a **singleton** and injected via primary-constructor syntax into both controllers.
The store reads the JSON file on every operation, mutates the in-memory list, and
writes it back — simple and correct for single-user use, **not safe for concurrent
writes**.

---

## Key Rules the AI Must Follow

### ✅ DO

- Register new services in `Program.cs` using `builder.Services.Add*`.
- Inject services into controllers via **primary constructor** syntax:
  ```csharp
  public class MyController(JsonDataStore store) : ControllerBase { }
  ```
- Keep all persistence (file I/O) inside `JsonDataStore`. Controllers call store
  methods only — never touch `System.IO` in a controller.
- Return `CreatedAtAction` for POST, `NoContent` for DELETE, `NotFound` for missing IDs.
- Validate `ModelState` at the top of POST/PUT actions.
- Use `decimal` for all monetary values (`Price`, `PriceAtSale`, `TotalAmount`).
- Use `DateTime.UtcNow` (not `DateTime.Now`) everywhere.
- Keep the frontend as a single `wwwroot/index.html` — no npm, no bundler.

### ❌ DO NOT

- Do **not** add file I/O anywhere outside `JsonDataStore`.
- Do **not** use `int` for money/price fields.
- Do **not** introduce `DateTime.Now` — UTC only.
- Do **not** add a build step or `package.json` to the frontend without discussing it first.
- Do **not** use `Thread.Sleep` or synchronous blocking in async code.
- Do **not** hardcode file paths — always derive from `IWebHostEnvironment.ContentRootPath`.
- Do **not** remove the CORS policy — the SPA calls the API from the browser.

---

## How to Run

```bash
cd PharmacyApp
dotnet run
# Open http://localhost:5000
```

For hot-reload during development:

```bash
dotnet watch run
```

---

## API Contract

### Medicines

| Method | Route | Body | Returns |
|---|---|---|---|
| GET | `/api/medicines` | — | `Medicine[]` |
| GET | `/api/medicines?search=xyz` | — | `Medicine[]` (filtered) |
| GET | `/api/medicines/{id}` | — | `Medicine` or 404 |
| POST | `/api/medicines` | `Medicine` (no Id) | 201 + `Medicine` |
| PUT | `/api/medicines/{id}` | `Medicine` | `Medicine` or 404 |
| DELETE | `/api/medicines/{id}` | — | 204 or 404 |

### Sales

| Method | Route | Body | Returns |
|---|---|---|---|
| GET | `/api/sales` | — | `SaleRecord[]` |
| POST | `/api/sales` | `{ medicineId, quantitySold, customerName }` | `SaleRecord` or 400 if out of stock |

---

## Data Models

```csharp
// Models/Medicine.cs
public class Medicine
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public DateTime ExpiryDate { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }
}

// Models/SaleRecord.cs
public class SaleRecord
{
    public int Id { get; set; }
    public int MedicineId { get; set; }
    public string MedicineName { get; set; } = string.Empty;
    public int QuantitySold { get; set; }
    public decimal PriceAtSale { get; set; }
    public decimal TotalAmount { get; set; }
    public DateTime SaleDate { get; set; }
    public string CustomerName { get; set; } = string.Empty;
}
```

---

## Business Logic Rules (enforced in JsonDataStore)

1. **Auto-increment ID**: `Max(existing IDs) + 1`, or 1 if the list is empty.
2. **Sale validation**: A sale is rejected (returns `null`) if `medicine == null`
   OR `medicine.Quantity < sale.QuantitySold`.
3. **Stock deduction**: On a successful sale, `medicine.Quantity -= sale.QuantitySold`
   is saved to `medicines.json` atomically in the same method as writing `sales.json`.
4. **Price snapshot**: `sale.PriceAtSale` and `sale.TotalAmount` are always set
   server-side from the current medicine price — never trust the client value.
5. **Seed data**: If `medicines.json` doesn't exist at startup, 7 seed medicines are
   written (mix of normal, low-stock, and near-expiry items for testing).

---

## Frontend Conventions (wwwroot/index.html)

- All state lives in `let medicines = []` and `let sales = []` — fetched on page load.
- API base: `const API = '/api'` — relative URL, never hardcoded port.
- Color alerts are CSS classes applied in `renderMedicines()`:
  - `.row-expiry-danger` → ExpiryDate ≤ 30 days from today
  - `.row-stock-warning` → Quantity < 10
- Modal open/close via `openModal(type, data)` / `closeModal()`.
- `showTab('medicines' | 'sales' | 'stats')` controls page switching.

---

## Known Limitations & Upgrade Notes

| Limitation | Suggested Fix |
|---|---|
| No concurrent write safety | Replace `JsonDataStore` with EF Core + SQLite/PostgreSQL |
| No authentication | Add ASP.NET Core Identity or JWT Bearer |
| No input sanitisation beyond ModelState | Add FluentValidation |
| `CustomerName` not linked to a Customer entity | Add `Customer` model + foreign key |
| All file reads load the full list into memory | Acceptable for < 10k records; use a DB beyond that |
| No audit trail (who changed what) | Add `CreatedBy` / `UpdatedBy` + timestamp fields |

---

## Common Tasks for the AI

### Add a new field to Medicine
1. Add property to `Models/Medicine.cs`.
2. No migration needed — JSON is schema-less.
3. Update the seed data in `JsonDataStore.SeedIfEmpty()`.
4. Add the field to the modal form and table in `wwwroot/index.html`.

### Add a new endpoint
1. Create method in the relevant controller.
2. If new business logic is needed, add a method to `JsonDataStore`.
3. Update `API Contract` section in this file.

### Switch storage to a real database
1. Install `Microsoft.EntityFrameworkCore.Sqlite` (or Npgsql).
2. Create `PharmacyDbContext` inheriting `DbContext`.
3. Replace `JsonDataStore` with a scoped `IPharmacyRepository` implementation.
4. Change `AddSingleton<JsonDataStore>` to `AddScoped<IPharmacyRepository, EfPharmacyRepository>` in `Program.cs`.
5. Run `dotnet ef migrations add InitialCreate`.
