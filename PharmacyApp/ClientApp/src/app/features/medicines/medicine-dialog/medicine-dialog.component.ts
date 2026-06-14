import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Medicine } from '../../../core/models/medicine.model';
import { MedicinesService } from '../../../core/services/medicines.service';

@Component({
  selector: 'app-medicine-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit Medicine' : 'Add Medicine' }}</h2>

    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Full Medicine Name</mat-label>
          <input matInput formControlName="fullName" placeholder="e.g. Amoxicillin 500mg"/>
          <mat-error>Name is required</mat-error>
        </mat-form-field>

        <div class="form-row-2">
          <mat-form-field appearance="outline">
            <mat-label>Brand</mat-label>
            <input matInput formControlName="brand" placeholder="e.g. Cipla"/>
            <mat-error>Brand is required</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Expiry Date</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="expiryDate"/>
            <mat-datepicker-toggle matIconSuffix [for]="picker"/>
            <mat-datepicker #picker/>
            <mat-error>Expiry date is required</mat-error>
          </mat-form-field>
        </div>

        <div class="form-row-2">
          <mat-form-field appearance="outline">
            <mat-label>Quantity</mat-label>
            <input matInput type="number" formControlName="quantity" min="0"/>
            <mat-error>Quantity is required</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Price (₹)</mat-label>
            <span matTextPrefix>₹&nbsp;</span>
            <input matInput type="number" formControlName="price" min="0" step="0.01"/>
            <mat-error>Price is required</mat-error>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Notes</mat-label>
          <textarea matInput formControlName="notes" rows="3"
            placeholder="Storage instructions, side effects, etc."></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancel</button>
      <button mat-flat-button color="primary" (click)="save()"
        [disabled]="form.invalid || saving()">
        {{ saving() ? 'Saving…' : (data ? 'Update' : 'Add') + ' Medicine' }}
      </button>
    </mat-dialog-actions>
  `,
})
export class MedicineDialogComponent {
  dialogRef = inject(MatDialogRef<MedicineDialogComponent>);
  data: Medicine | null = inject(MAT_DIALOG_DATA);
  fb = inject(FormBuilder);
  service = inject(MedicinesService);
  snackBar = inject(MatSnackBar);
  saving = signal(false);

  form = this.fb.group({
    fullName:   [this.data?.fullName   ?? '', Validators.required],
    brand:      [this.data?.brand      ?? '', Validators.required],
    expiryDate: [this.data ? new Date(this.data.expiryDate) : null as Date | null, Validators.required],
    quantity:   [this.data?.quantity   ?? 0,  [Validators.required, Validators.min(0)]],
    price:      [this.data?.price      ?? 0,  [Validators.required, Validators.min(0)]],
    notes:      [this.data?.notes      ?? ''],
  });

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value;
    const d = v.expiryDate as Date;
    const payload = {
      fullName:   v.fullName!,
      brand:      v.brand!,
      expiryDate: d instanceof Date ? d.toISOString() : new Date(d).toISOString(),
      quantity:   v.quantity!,
      price:      v.price!,
      notes:      v.notes ?? '',
    };

    const op = this.data
      ? this.service.update(this.data.id, payload)
      : this.service.create(payload);

    op.subscribe({
      next:  (result) => { this.saving.set(false); this.dialogRef.close(result); },
      error: () => {
        this.saving.set(false);
        this.snackBar.open('Failed to save. Please try again.', 'Close', { duration: 3000 });
      },
    });
  }
}
