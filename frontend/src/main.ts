import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

import { AppComponent } from './app/app.component';
import { authGuard } from './app/guards/auth.guard';
import { authInterceptor } from './app/services/auth.interceptor';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./app/pages/upload/upload.page').then((m) => m.UploadPageComponent),
  },
  {
    path: 'order',
    loadComponent: () =>
      import('./app/pages/order/order-wizard.page').then((m) => m.OrderWizardPageComponent),
  },
  {
    path: 'order/confirmation',
    loadComponent: () =>
      import('./app/pages/order-confirmation/order-confirmation.page').then(
        (m) => m.OrderConfirmationPageComponent,
      ),
  },
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./app/pages/admin-login/admin-login.page').then((m) => m.AdminLoginPageComponent),
  },
  {
    path: 'admin/dashboard',
    pathMatch: 'full',
    redirectTo: 'admin/orders',
  },
  {
    path: 'admin/orders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./app/pages/admin/admin-orders.page').then((m) => m.AdminOrdersPageComponent),
  },
  {
    path: 'admin/orders/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./app/pages/admin/admin-order-detail.page').then((m) => m.AdminOrderDetailPageComponent),
  },
];

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    importProvidersFrom(ReactiveFormsModule),
  ],
}).catch((err) => console.error(err));