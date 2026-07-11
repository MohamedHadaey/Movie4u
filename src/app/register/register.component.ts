import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService, RegisterRequest } from '../auth.service';

function matchingPasswords(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const rePassword = control.get('rePassword')?.value;

  if (!password || !rePassword) {
    return null;
  }

  return password === rePassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent implements OnInit {
  constructor(
    private _AuthService: AuthService,
    private _Router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {}

  loading: boolean = false;
  error: string = '';
  showPassword: boolean = false;
  showRePassword: boolean = false;

  registerForm: FormGroup = new FormGroup(
    {
      name: new FormControl(null, [
        Validators.required,
        Validators.pattern(/^[A-Z][a-zA-Z ]{2,29}$/),
      ]),
      email: new FormControl(null, [Validators.required, Validators.email]),
      password: new FormControl(null, [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(20),
      ]),
      rePassword: new FormControl(null, [Validators.required]),
      phone: new FormControl(null, [
        Validators.required,
        Validators.pattern(/^(20)?01[0125][0-9]{8}$/),
      ]),
    },
    { validators: matchingPasswords }
  );

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleRePasswordVisibility(): void {
    this.showRePassword = !this.showRePassword;
  }

  submitRegisterForm(registerForm: FormGroup): void {
    if (registerForm.invalid) {
      registerForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    this._AuthService.register(registerForm.value as RegisterRequest).subscribe({
      next: (response) => {
        this.loading = false;
        this.toastr.success(response.message || 'Registration successful');
        this.registerForm.reset();

        setTimeout(() => {
          this._Router.navigate(['/login']);
        }, 3000);
      },
      error: (error) => {
        this.loading = false;
        this.error = error.error?.message || error.message || 'Registration failed';
        this.toastr.error(this.error, 'Failed');
      },
    });
  }
}