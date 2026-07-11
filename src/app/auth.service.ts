import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import jwtDecode from 'jwt-decode';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../environments/environment';

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    name: string;
    email: string;
    role?: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly tokenKey = 'token';
  private readonly userNameKey = 'UserName';
  private readonly authApiUrl = `${environment.apiBaseUrl}/auth`;

  private tokenSubject = new BehaviorSubject<string | null>(this.getToken());
  token$ = this.tokenSubject.asObservable();

  userData = new BehaviorSubject<any>(null);

  constructor(private _HttpClient: HttpClient, private _Router: Router) {
    if (this.getToken() != null) {
      this.saveUserData();
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  saveUserData(): void {
    const token = this.getToken();

    if (!token) {
      this.userData.next(null);
      this.tokenSubject.next(null);
      return;
    }

    try {
      this.userData.next(jwtDecode(token));
    } catch {
      this.userData.next({ name: localStorage.getItem(this.userNameKey) });
    }

    this.tokenSubject.next(token);
  }

  register(data: RegisterRequest): Observable<any> {
    return this._HttpClient.post(`${this.authApiUrl}/signup`, data);
  }

  login(data: LoginRequest): Observable<LoginResponse> {
    return this._HttpClient.post<LoginResponse>(`${this.authApiUrl}/signin`, data).pipe(
      tap((res) => {
        localStorage.setItem(this.tokenKey, res.token);
        localStorage.setItem(this.userNameKey, res.user.name);
        this.userData.next(res.user);
        this.tokenSubject.next(res.token);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.userData.next(null);
    this.tokenSubject.next(null);
    this._Router.navigate(['/login']);
  }

  signUp(formData: RegisterRequest): Observable<any> {
    return this.register(formData);
  }

  signIn(formData: LoginRequest): Observable<LoginResponse> {
    return this.login(formData);
  }

  logOut(): void {
    this.logout();
  }

  forgotPasswords(formData: object): Observable<any> {
    return this._HttpClient.post(`${this.authApiUrl}/forgotPasswords`, formData);
  }

  verifyResetCode(formData: object): Observable<any> {
    return this._HttpClient.post(`${this.authApiUrl}/verifyResetCode`, formData);
  }

  resetPassword(formData: object): Observable<any> {
    return this._HttpClient.put(`${this.authApiUrl}/resetPassword`, formData);
  }

  getUserIdFromToken(): string | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }

    try {
      const decoded = jwtDecode<{ id: string }>(token);
      return decoded.id;
    } catch {
      return null;
    }
  }
}