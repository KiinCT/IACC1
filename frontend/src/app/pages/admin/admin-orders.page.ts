import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { OrderItem, OrderService } from '../../services/order.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-100 p-4 sm:p-8">
      <div class="mx-auto max-w-6xl">
        <div class="mb-6 flex items-center justify-between">
          <h1 class="text-2xl font-bold">Đơn hàng</h1>
          <button class="rounded-md border px-3 py-1.5" (click)="logout()">Đăng xuất</button>
        </div>

        <div class="overflow-hidden rounded-xl bg-white shadow">
          <table class="min-w-full text-sm">
            <thead class="bg-gray-100 text-left">
              <tr>
                <th class="px-4 py-3">ID</th>
                <th class="px-4 py-3">Tên khách</th>
                <th class="px-4 py-3">Tổng tiền</th>
                <th class="px-4 py-3">Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let order of orders" class="cursor-pointer border-t hover:bg-gray-50" (click)="openOrder(order)">
                <td class="px-4 py-3">{{ order.id }}</td>
                <td class="px-4 py-3">{{ order.name }}</td>
                <td class="px-4 py-3">{{ (order.totalPrice || 0) | number }} đ</td>
                <td class="px-4 py-3">{{ order.createdAt | date:'dd/MM/yyyy HH:mm' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class AdminOrdersPageComponent implements OnInit {
  orders: OrderItem[] = [];

  constructor(
    private readonly orderService: OrderService,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  async ngOnInit(): Promise<void> {
    this.orders = await firstValueFrom(this.orderService.getOrders());
  }

  openOrder(order: OrderItem): void {
    this.router.navigate(['/admin/orders', order.id]);
  }

  logout(): void {
    this.authService.logout();
    window.location.href = '/admin/login';
  }
}
