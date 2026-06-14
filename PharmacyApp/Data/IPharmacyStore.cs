using PharmacyApp.Models;

namespace PharmacyApp.Data;

public interface IPharmacyStore
{
    List<Medicine> GetMedicines();
    Medicine? GetMedicine(int id);
    Medicine AddMedicine(Medicine m);
    Medicine? UpdateMedicine(int id, Medicine updated);
    bool DeleteMedicine(int id);
    List<SaleRecord> GetSales();
    SaleRecord? AddSale(SaleRecord sale);
}
