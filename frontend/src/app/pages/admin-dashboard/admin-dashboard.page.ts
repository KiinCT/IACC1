import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 p-6">
      <div class="mx-auto max-w-3xl rounded-xl bg-white p-6 shadow">
        <h1 class="text-xl font-bold">Trang này không dùng</h1>
        <p class="mt-2 text-gray-600">
          Repo này đã chuyển sang Supabase-only (Netlify + Supabase). Trang legacy này được giữ lại
          để tránh lỗi build.
        </p>
      </div>
    </div>
  `,
})
export class LegacyPlaceholderPageComponent {}
