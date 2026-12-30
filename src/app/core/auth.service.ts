import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { AuthUser } from './models';
import { API_BASE_URL } from './api.config';

const API = API_BASE_URL;
@Injectable({ providedIn: 'root' })
export class AuthService {
  user = signal<AuthUser | null>(this.readUser());
  constructor(private http: HttpClient) {}
  private readUser(): AuthUser | null {
    const raw = localStorage.getItem('fs_user');
    try { return raw ? JSON.parse(raw) as AuthUser : null; } catch { return null; }
  }
  login(email: string, password: string) {
    return this.http.post<{token:string;user:AuthUser}>(`${API}/auth/login`, {email,password}).pipe(
      tap(result => {
        localStorage.setItem('fs_token', result.token);
        localStorage.setItem('fs_user', JSON.stringify(result.user));
        this.user.set(result.user);
      })
    );
  }
  logout() {
    localStorage.removeItem('fs_token'); localStorage.removeItem('fs_user'); this.user.set(null);
  }
  get token() { return localStorage.getItem('fs_token'); }
}
