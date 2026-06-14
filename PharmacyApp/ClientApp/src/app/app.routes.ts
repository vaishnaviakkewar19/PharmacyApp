import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'medicines', pathMatch: 'full' },
  {
    path: 'medicines',
    loadComponent: () =>
      import('./features/medicines/medicines.component').then(m => m.MedicinesComponent),
  },
  {
    path: 'sales',
    loadComponent: () =>
      import('./features/sales/sales.component').then(m => m.SalesComponent),
  },
];
