using System.Text.Json;
using PharmacyApp.Models;

namespace PharmacyApp.Data;

public class JsonDataStore : IPharmacyStore
{
    private readonly string _medicinesPath;
    private readonly string _salesPath;
    private readonly JsonSerializerOptions _opts = new() { WriteIndented = true };

    public JsonDataStore(IWebHostEnvironment env)
    {
        var dataDir = Path.Combine(env.ContentRootPath, "Data");
        Directory.CreateDirectory(dataDir);
        _medicinesPath = Path.Combine(dataDir, "medicines.json");
        _salesPath = Path.Combine(dataDir, "sales.json");
        SeedIfEmpty();
    }

    // ---------- Medicines ----------
    public List<Medicine> GetMedicines()
    {
        if (!File.Exists(_medicinesPath)) return [];
        var json = File.ReadAllText(_medicinesPath);
        return JsonSerializer.Deserialize<List<Medicine>>(json, _opts) ?? [];
    }

    public Medicine? GetMedicine(int id) => GetMedicines().FirstOrDefault(m => m.Id == id);

    public Medicine AddMedicine(Medicine m)
    {
        var list = GetMedicines();
        m.Id = list.Count > 0 ? list.Max(x => x.Id) + 1 : 1;
        list.Add(m);
        Save(_medicinesPath, list);
        return m;
    }

    public Medicine? UpdateMedicine(int id, Medicine updated)
    {
        var list = GetMedicines();
        var idx = list.FindIndex(m => m.Id == id);
        if (idx < 0) return null;
        updated.Id = id;
        list[idx] = updated;
        Save(_medicinesPath, list);
        return updated;
    }

    public bool DeleteMedicine(int id)
    {
        var list = GetMedicines();
        var item = list.FirstOrDefault(m => m.Id == id);
        if (item == null) return false;
        list.Remove(item);
        Save(_medicinesPath, list);
        return true;
    }

    // ---------- Sales ----------
    public List<SaleRecord> GetSales() =>
        File.Exists(_salesPath)
            ? JsonSerializer.Deserialize<List<SaleRecord>>(File.ReadAllText(_salesPath), _opts) ?? []
            : [];

    public SaleRecord? AddSale(SaleRecord sale)
    {
        var medicines = GetMedicines();
        var med = medicines.FirstOrDefault(m => m.Id == sale.MedicineId);
        if (med == null || med.Quantity < sale.QuantitySold) return null;

        // Deduct stock
        med.Quantity -= sale.QuantitySold;
        Save(_medicinesPath, medicines);

        // Record sale
        var sales = GetSales();
        sale.Id = sales.Count > 0 ? sales.Max(s => s.Id) + 1 : 1;
        sale.MedicineName = med.FullName;
        sale.PriceAtSale = med.Price;
        sale.TotalAmount = med.Price * sale.QuantitySold;
        sale.SaleDate = DateTime.UtcNow;
        sales.Add(sale);
        Save(_salesPath, sales);
        return sale;
    }

    private void Save<T>(string path, T data) =>
        File.WriteAllText(path, JsonSerializer.Serialize(data, _opts));

    private void SeedIfEmpty()
    {
        if (!File.Exists(_medicinesPath))
        {
            var seed = new List<Medicine>
            {
                new() { Id=1, FullName="Amoxicillin 500mg", Notes="Antibiotic. Store below 25°C.", ExpiryDate=DateTime.UtcNow.AddDays(20), Quantity=8, Price=12.50m, Brand="Cipla" },
                new() { Id=2, FullName="Paracetamol 650mg", Notes="Analgesic and antipyretic.", ExpiryDate=DateTime.UtcNow.AddDays(180), Quantity=150, Price=4.99m, Brand="GSK" },
                new() { Id=3, FullName="Metformin 500mg", Notes="Type 2 Diabetes management.", ExpiryDate=DateTime.UtcNow.AddDays(25), Quantity=60, Price=8.75m, Brand="Sun Pharma" },
                new() { Id=4, FullName="Atorvastatin 10mg", Notes="Cholesterol control.", ExpiryDate=DateTime.UtcNow.AddDays(300), Quantity=5, Price=22.00m, Brand="Pfizer" },
                new() { Id=5, FullName="Cetirizine 10mg", Notes="Antihistamine for allergies.", ExpiryDate=DateTime.UtcNow.AddDays(90), Quantity=200, Price=3.50m, Brand="Mankind" },
                new() { Id=6, FullName="Omeprazole 20mg", Notes="Proton pump inhibitor.", ExpiryDate=DateTime.UtcNow.AddDays(15), Quantity=45, Price=11.25m, Brand="AstraZeneca" },
                new() { Id=7, FullName="Azithromycin 250mg", Notes="Macrolide antibiotic.", ExpiryDate=DateTime.UtcNow.AddDays(240), Quantity=7, Price=18.00m, Brand="Cipla" },
            };
            Save(_medicinesPath, seed);
        }
        if (!File.Exists(_salesPath)) Save(_salesPath, new List<SaleRecord>());
    }
}
