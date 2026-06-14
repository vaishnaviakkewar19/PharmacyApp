import { Component, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Medicine } from '../../../core/models/medicine.model';
import { SalesService } from '../../../core/services/sales.service';

@Component({
  selector: 'app-sale-dialog',
  standalone: true,
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  template: `
    <h2 mat-dialog-title>Record Sale</h2>

    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Medicine</mat-label>
          <mat-select formControlName="medicineId" (selectionChange)="onMedSelect()">
            @for (m of medicines; track m.id) {
              <mat-option [value]="m.id">{{ m.fullName }} ({{ m.brand }})</mat-option>
            }
          </mat-select>
          <mat-error>Please select a medicine</mat-error>
        </mat-form-field>

        @if (selectedMed()) {
          <div class="stock-info">
            Stock available: <strong>{{ selectedMed()!.quantity }}</strong> units ·
            Price: <strong>₹{{ selectedMed()!.price | number:'1.2-2' }}</strong>
          </div>
        }

        <div class="form-row-2">
          <mat-form-field appearance="outline">
            <mat-label>Quantity to Sell</mat-label>
            <input matInput type="number" formControlName="quantitySold" min="1"
              [max]="selectedMed()?.quantity ?? 9999"/>
            <mat-error>Valid quantity required</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Customer Name</mat-label>
            <input matInput formControlName="customerName" placeholder="Optional"/>
          </mat-form-field>
        </div>

      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancel</button>
      <button mat-flat-button color="primary" (click)="save()"
        [disabled]="form.invalid || saving()">
        {{ saving() ? 'Recording…' : 'Record Sale' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .stock-info {
      padding: 8px 12px;
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      border-radius: 6px;
      font-size: 13px;
      color: #1E40AF;
      margin-bottom: 4px;
    }
  `],
})
export class SaleDialogComponent implements OnInit {
  dialogRef  = inject(MatDialogRef<SaleDialogComponent>);
  medicines: Medicine[] = inject(MAT_DIALOG_DATA);
  fb         = inject(FormBuilder);
  salesSvc   = inject(SalesService);
  snackBar   = inject(MatSnackBar);
  saving     = signal(false);
  selectedMed = signal<Medicine | null>(null);

  form = this.fb.group({
    medicineId:   [null as number | null, Validators.required],
    quantitySold: [1, [Validators.required, Validators.min(1)]],
    customerName: [''],
  });

  ngOnInit() {}

  onMedSelect() {
    const id = this.form.value.medicineId;
    this.selectedMed.set(this.medicines.find(m => m.id === id) ?? null);
    const max = this.selectedMed()?.quantity ?? 9999;
    this.form.get('quantitySold')?.setValidators([Validators.required, Validators.min(1), Validators.max(max)]);
    this.form.get('quantitySold')?.updateValueAndValidity();
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value;
    this.salesSvc.create({
      medicineId:   v.medicineId!,
      quantitySold: v.quantitySold!,
      customerName: v.customerName ?? '',
    }).subscribe({
      next:  (result) => { this.saving.set(false); this.dialogRef.close(result); },
      error: (err) => {
        this.saving.set(false);
        const msg = err?.error?.error ?? 'Failed to record sale. Check stock availability.';
        this.snackBar.open(msg, 'Close', { duration: 4000 });
      },
    });
  }
}
