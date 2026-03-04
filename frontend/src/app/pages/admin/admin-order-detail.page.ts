import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { OrderItem, OrderService } from '../../services/order.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-100 p-4 sm:p-8" *ngIf="order">
      <div class="mx-auto max-w-6xl">
        <button class="mb-4 rounded-md border px-3 py-1.5" (click)="goBack()">← Quay lại</button>

        <div class="rounded-xl bg-white p-5 shadow">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 class="text-2xl font-bold">Chi tiết đơn</h1>
              <p class="text-sm text-gray-500">Mã đơn: {{ order.id }}</p>
              <p class="mt-3 text-sm"><b>Tên:</b> {{ order.name }}</p>
              <p class="text-sm"><b>SĐT:</b> {{ order.phone }}</p>
              <p class="text-sm"><b>Địa chỉ:</b> {{ order.address }}</p>
              <p class="text-sm" *ngIf="order.totalPrice"><b>Tổng:</b> {{ order.totalPrice | number }}đ</p>
              <p class="text-sm text-gray-500"><b>Tạo lúc:</b> {{ order.createdAt | date:'short' }}</p>
            </div>

            <div class="mt-4 flex gap-2 sm:mt-0">
              <button class="rounded-md border px-3 py-1.5" (click)="remove()">Xóa đơn</button>
            </div>
          </div>

          <div class="mt-6">
            <h2 class="mb-3 text-lg font-semibold">Ảnh ({{ order.images.length }})</h2>

            <div class="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <b>Lưu ý:</b> Tính năng tải ZIP đã bị tắt khi deploy Supabase-only.
              Bạn có thể tải từng ảnh bằng nút “Tải ảnh gốc”.
            </div>

            <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              <div class="rounded-lg bg-white shadow-sm" *ngFor="let img of order.images; index as i">
                <img [src]="img.previewUrl" class="h-40 w-full rounded-t-lg object-cover" />
                <div class="flex items-center justify-between gap-2 p-3">
                  <div class="text-xs text-gray-600">#{{ i + 1 }}</div>
                  <a
                    class="rounded-md border px-2 py-1 text-xs"
                    [href]="img.originalUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    >Tải ảnh gốc</a
                  >
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  `,
})
export class AdminOrderDetailPageComponent implements OnInit {
  order?: OrderItem;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly orderService: OrderService,
  ) {}

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.order = await firstValueFrom(this.orderService.getOrderById(id));
  }

  goBack(): void {
    this.router.navigate(['/admin/orders']);
  }

  async remove(): Promise<void> {
    if (!this.order) return;
    await firstValueFrom(this.orderService.deleteOrder(this.order.id));
    await this.router.navigate(['/admin/orders']);
  }
}
