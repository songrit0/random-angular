import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-winner-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <div style="padding: 16px; min-width: 240px;">
      <h2 mat-dialog-title>ผู้โชคดีคือ</h2>
      <div mat-dialog-content>
        <p style="font-size: 1.2em; font-weight: 600;">{{ data.label }}</p>
      </div>
      <div mat-dialog-actions style="justify-content:flex-end;">
        <button mat-button (click)="close()">OK</button>
      </div>
    </div>
  `,
})
export class WinnerDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<WinnerDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { label: string }
  ) {}

  close() {
    this.dialogRef.close();
  }
}
