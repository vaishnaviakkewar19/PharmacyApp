import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SaleRecord } from '../models/sale-record.model';

export interface NewSaleRequest {
  medicineId: number;
  quantitySold: number;
  customerName: string;
}

@Injectable({ providedIn: 'root' })
export class SalesService {
  private http = inject(HttpClient);
  private url = '/api/sales';

  getAll() {
    return this.http.get<SaleRecord[]>(this.url);
  }

  create(payload: NewSaleRequest) {
    return this.http.post<SaleRecord>(this.url, payload);
  }
}
