import { Injectable } from '@angular/core';

// Legacy service from earlier scaffold (NestJS API).
// The Supabase-only deployment does not use this service.
// Kept as a stub so the project still compiles even if imported somewhere later.
@Injectable({ providedIn: 'root' })
export class ApiService {
  createCustomer(_payload: { name: string; email: string; phone?: string }) {
    throw new Error('ApiService is deprecated in Supabase-only mode.');
  }
}
