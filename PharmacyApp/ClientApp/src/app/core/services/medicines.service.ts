import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Medicine } from '../models/medicine.model';

@Injectable({ providedIn: 'root' })
export class MedicinesService {
  private http = inject(HttpClient);
  private url = '/api/medicines';

  getAll() {
    return this.http.get<Medicine[]>(this.url);
  }

  search(q: string) {
    return this.http.get<Medicine[]>(this.url, { params: new HttpParams().set('search', q) });
  }

  create(payload: Omit<Medicine, 'id'>) {
    return this.http.post<Medicine>(this.url, payload);
  }

  update(id: number, payload: Omit<Medicine, 'id'>) {
    return this.http.put<Medicine>(`${this.url}/${id}`, payload);
  }

  delete(id: number) {
    return this.http.delete(`${this.url}/${id}`);
  }
}
