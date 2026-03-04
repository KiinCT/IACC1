import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OrderStateService } from '../../services/order-state.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upload.page.html',
  styleUrls: ['./upload.page.css'],
})
export class UploadPageComponent {
  constructor(
    private readonly router: Router,
    private readonly orderState: OrderStateService,
  ) {}

  async onStartFiles(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];

    if (!files.length) return;

    this.orderState.reset();
    // Không giới hạn số ảnh ở FE (sẽ upload theo batch ở bước đặt hàng)
    this.orderState.localFiles = files;

    input.value = '';

    await this.router.navigate(['/order']);
  }
}