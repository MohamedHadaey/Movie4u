import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../environments/environment';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authService.getToken();
    const isEcommerceApiRequest = req.url.startsWith(environment.apiBaseUrl);

    if (!token || !isEcommerceApiRequest) {
      return next.handle(req);
    }

    return next.handle(
      req.clone({
        setHeaders: {
          token,
        },
      })
    );
  }
}