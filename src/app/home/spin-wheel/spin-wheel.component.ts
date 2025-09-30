
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-spin-wheel',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  templateUrl: './spin-wheel.component.html',
  styleUrls: ['./spin-wheel.component.scss']
})
export class SpinWheelComponent {

  private logWithTime(...args: any[]) {
    const now = new Date();
    const time = now.toISOString().split('T')[1].replace('Z', '');
    console.log(`[${time}]`, ...args);
  }

  @Input() items: string[] = [];
  @Input() colors: string[] = [];
  @Input() spins = 5;
  @Input() duration = 4;
  @Output() result = new EventEmitter<{ index: number, label: string }>();

  rotation = 0;
  isSpinning = false;
  private spinTimeout: any = null;
  // 1 = clockwise (default), -1 = counter-clockwise
  private spinDirection = 1;

  private dialog = inject(MatDialog);

  currentSpinDuration = this.duration; // ใช้ใน template

  get segmentCount() {
    return this.items.length;
  }

  get anglePerSegment() {
    return 360 / this.segmentCount;
  }

  get wheelGradient(): string {
    const defaultColors = [
      '#f44336', '#e91e63', '#9c27b0', '#3f51b5', '#2196f3', '#03a9f4',
      '#009688', '#4caf50', '#8bc34a', '#ffeb3b', '#ff9800', '#795548'
    ];
    const c = this.colors.length ? this.colors : defaultColors;
    const parts: string[] = [];
    for (let i = 0; i < this.segmentCount; i++) {
      const color = c[i % c.length];
      const start = i * this.anglePerSegment;
      const end = start + this.anglePerSegment;
      parts.push(`${color} ${start}deg ${end}deg`);
    }
    return `conic-gradient(${parts.join(',')})`;
  }
  startSpin(duration?: number, iswinner?: boolean, fixedIndex?: number): Promise<void> {
    return new Promise((resolve) => {
      if (this.spinTimeout) {
        clearTimeout(this.spinTimeout);
        this.spinTimeout = null;
        this.isSpinning = false;
      }
      if (this.segmentCount === 0) return resolve();
      this.isSpinning = true;

      const spinDurationRaw = duration !== undefined ? duration : this.duration;
      const spinDuration = spinDurationRaw < 0.2 ? 0.2 : spinDurationRaw;
      // set transition duration immediately so template has consistent value
      this.currentSpinDuration = spinDuration;

      const chosenIndex = fixedIndex !== undefined ? fixedIndex : Math.floor(Math.random() * this.segmentCount);

      let edgeOffset = 0;
      if (Math.random() < 0.5) {
        edgeOffset = (Math.random() < 0.5 ? -1 : 1) * (this.anglePerSegment / 3);
      }
      const target = chosenIndex * this.anglePerSegment + this.anglePerSegment / 2 + edgeOffset;

      const minSpins = Math.max(1, this.spins);
      // Calculate final rotation depending on spin direction.
      // For clockwise (1) we spin positive degrees so that resulting
      // (360 - (rotation % 360)) === target. For counter-clockwise (-1)
      // we use a negative rotation of similar magnitude that resolves to
      // the same target index.
      let finalRotation: number;
      if (this.spinDirection === 1) {
        finalRotation = (360 * minSpins) + (360 - target);
      } else {
        finalRotation = - (360 * minSpins + target);
      }
      const jitter = (Math.random() - 0.5) * Math.min(8, this.anglePerSegment / 3);
      const finalRotationWithJitter = finalRotation + jitter;

      // set currentSpinDuration and apply rotation on next microtask so bindings settle first
      // (avoid changing bound style.transition via direct DOM writes which triggers ExpressionChangedAfterItHasBeenCheckedError)
      Promise.resolve().then(() => {
        this.rotation = finalRotationWithJitter;
      });

      this.spinTimeout = setTimeout(() => {
        this.isSpinning = false;
        this.spinTimeout = null;
        // reset transition duration to 0 so template doesn't flip transition value
        this.currentSpinDuration = 0;
        // toggle direction so next spin goes the other way
        this.spinDirection = -this.spinDirection;
        if (iswinner) {
          const winner = this.items[chosenIndex];
          this.result.emit({ index: chosenIndex, label: winner });
          // open dialog to show winner (dynamic import to avoid static dependency)
          import('../winner-dialog.component').then(m => {
            this.dialog.open(m.WinnerDialogComponent, { data: { label: winner } });
          }).catch(err => {
            // fallback to alert if dialog cannot be loaded
            console.error('Failed to load WinnerDialogComponent', err);
            alert(`ผู้โชคดีคือ: ${winner}`);
          });
        }
        resolve();
      }, spinDuration * 1000 + 50);
    });
  }


  labelRotation(i: number) {
    const angle = i * this.anglePerSegment + this.anglePerSegment / 2;
    return `rotate(${angle - 10}deg) translate(0, -140px) rotate(6.5deg)`;
  }
}
