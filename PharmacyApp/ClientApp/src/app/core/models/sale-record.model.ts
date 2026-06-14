export interface SaleRecord {
  id: number;
  medicineId: number;
  medicineName: string;
  quantitySold: number;
  priceAtSale: number;
  totalAmount: number;
  saleDate: string;
  customerName: string;
}
