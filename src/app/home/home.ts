import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SpinWheelComponent } from "./spin-wheel/spin-wheel.component";

@Component({
  selector: 'app-home',
  imports: [
    MatToolbarModule,
    MatCardModule,
    MatButtonModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    SpinWheelComponent
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class Home {

  form = new FormGroup({
    name: new FormControl(`Eric\nCharles\nBeatriz\nHanna\nGabriel\nDiya\nAli\nFatima`)
  });

  items: string[] = [];
  rotation = 0;
  result = '';
  colors: string[] = ['#2196f3', '#4caf50', '#f44336', '#ffeb3b']; // สลับสี

  constructor() {
    this.form.get('name')!.valueChanges.subscribe(val => {
      this.items = (val ?? '').split('\n').filter(i => i.trim() !== '');
    });
    // Initialize items on load
    this.items = (this.form.value.name ?? '').split('\n').filter(i => i.trim() !== '');
  }

  spin() {
    if (!this.items.length) return;
    const randomIndex = Math.floor(Math.random() * this.items.length);
    this.result = this.items[randomIndex];

    const degreesPerItem = 360 / this.items.length;
    const offset = randomIndex * degreesPerItem;

    const extraSpins = 5 * 360; // หมุน 5 รอบก่อนหยุด
    this.rotation = extraSpins + (360 - offset);
  }

  getColor(index: number) {
    return this.colors[index % this.colors.length];
  }

  getSegmentRotation(index: number) {
    return `rotate(${index * 360 / this.items.length}deg)`;
  }
}
