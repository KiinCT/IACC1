import { Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';
import { supabase } from '../lib/supabase';

@Injectable({ providedIn: 'root' })
export class AuthService {
  adminLogin(body: { email: string; password: string }): Observable<void> {
    return from(this.adminLoginAsync(body.email, body.password));
  }

  private async adminLoginAsync(email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    // For the route guard (sync check)
    localStorage.setItem('isAdmin', '1');
  }

  async logoutAsync(): Promise<void> {
    try {
      await supabase.auth.signOut();
    } finally {
      localStorage.removeItem('isAdmin');
    }
  }

  logout(): void {
    void this.logoutAsync();
  }

  isLoggedIn(): boolean {
    return localStorage.getItem('isAdmin') === '1';
  }
}
