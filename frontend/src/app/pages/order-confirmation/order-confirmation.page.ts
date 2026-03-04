import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="confirmation-shell">
      <div class="card">
        <h1>Đặt hàng thành công 🎉</h1>
        <p>Cảm ơn bạn đã đặt hàng tại IACC. Chúng tôi sẽ sớm liên hệ để xác nhận đơn.</p>
        <a routerLink="/order">Tạo đơn mới</a>
      </div>
    </div>
  `,
  styles: [
    `
      .confirmation-shell { min-height: 100vh; display: grid; place-items: center; background: #f8fafc; padding: 16px; }
      .card { max-width: 480px; background: white; border: 1px solid #e5e7eb; border-radius: 20px; padding: 28px; text-align: center; }
      a { display: inline-block; margin-top: 10px; color: #111827; }
    `,
  ],
})
export class OrderConfirmationPageComponent {}
