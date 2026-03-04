import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './admin-login.page.html',
})
export class AdminLoginPageComponent {
  loading = false;
  error = '';
  form!: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  async submit(): Promise<void> {
    this.error = '';
    if (this.form.invalid) return;

    this.loading = true;
    try {
      const { email, password } = this.form.getRawValue() as { email: string; password: string };

      // gọi đúng hàm login trong AuthService (xem mục 2 bên dưới)
      await firstValueFrom(this.authService.adminLogin({ email, password }));

      await this.router.navigateByUrl('/admin/dashboard');
    } catch (e: any) {
      this.error = e?.error?.message ?? 'Login failed';
    } finally {
      this.loading = false;
    }
  }
}