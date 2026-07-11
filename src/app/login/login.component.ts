import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, LoginRequest } from '../auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  constructor(
    private _AuthService: AuthService,
    private _Router: Router,
    private toastr: ToastrService
  ) {}

  loading: boolean = false;
  error: string = '';
  showPassword: boolean = false;

  loginForm: FormGroup = new FormGroup({
    email: new FormControl(null, [Validators.required, Validators.email]),
    password: new FormControl(null, [
      Validators.required,
      Validators.minLength(6),
      Validators.maxLength(20),
    ]),
  });

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  submitLoginForm(loginForm: FormGroup): void {
    if (loginForm.invalid) {
      loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    this._AuthService.login(loginForm.value as LoginRequest).subscribe({
      next: (response) => {
        this.loading = false;
        this.toastr.success(response.message || 'Success');
        this.loginForm.reset();

        setTimeout(() => {
          this._Router.navigate(['/home']);
        }, 1000);
      },
      error: (error) => {
        this.loading = false;
        this.error = error.error?.message || error.message || 'Login failed';
        this.toastr.error(this.error, 'Failed');
      },
    });
  }

  ngOnInit(): void { }
}