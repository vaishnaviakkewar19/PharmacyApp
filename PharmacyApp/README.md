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
