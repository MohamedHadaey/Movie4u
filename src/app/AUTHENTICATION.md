# Authentication Handoff

This document describes the authentication logic used in this React E-commerce app so the same flow, storage keys, headers, and endpoints can be reused in another Angular app.

## API Base URL

```text
https://ecommerce.routemisr.com/api/v1
```

## Auth Endpoints

### Register

```http
POST https://ecommerce.routemisr.com/api/v1/auth/signup
Content-Type: application/json
```

Request body:

```json
{
  "name": "User Name",
  "email": "user@example.com",
  "password": "123456",
  "rePassword": "123456",
  "phone": "01012345678"
}
```

Current React behavior:

- Uses `src/components/Register/Register.jsx`.
- Sends the form values directly to `/auth/signup`.
- On success, shows a success message and navigates to `/login` after 3 seconds.
- Does not save a token from registration.
- On error, displays `error.response?.data?.message || error.message`.

Validation rules used before submit:

- `name`: required, must match `^[A-Z][a-zA-Z ]{2,29}$`
- `email`: required, valid email
- `password`: required, min 6, max 20
- `rePassword`: required, must equal `password`
- `phone`: required, must match `^(20)?01[0125][0-9]{8}$`

### Login

```http
POST https://ecommerce.routemisr.com/api/v1/auth/signin
Content-Type: application/json
```

Request body:

```json
{
  "email": "user@example.com",
  "password": "123456"
}
```

Expected successful response shape used by the app:

```json
{
  "message": "success",
  "user": {
    "name": "User Name",
    "email": "user@example.com",
    "role": "user"
  },
  "token": "jwt-token-here"
}
```

Current React behavior:

- Uses `src/components/Login/Login.jsx`.
- Sends login values to `/auth/signin`.
- On success:
  - Saves `res.data.token` in `localStorage` using key `token`.
  - Saves `res.data.user.name` in `localStorage` using key `UserName`.
  - Updates `AuthContext` state with `setToken(res.data.token)`.
  - Navigates to `/home` after 1 second.
  - Calls `getUserCart()` after 3 seconds.
- On error, displays `error.response?.data?.message || error.message`.

Validation rules used before submit:

- `email`: required, valid email
- `password`: required, min 6, max 20

## Local Storage Contract

The current app uses these browser storage keys:

| Key | Purpose | Set In | Removed In |
| --- | --- | --- | --- |
| `token` | JWT returned by `/auth/signin`; used to decide auth state and authenticate cart/order requests. | Login success | Logout |
| `UserName` | User display name from login response; used in the cart welcome message. | Login success | Not removed currently |
| `i18nextLng` | Current language. Not part of auth, but also stored in local storage. | Navbar language toggle | Not removed |

Important: protected routes and authenticated API calls read the token directly from `localStorage`. The context state is mainly used by the navbar and some cart actions.

## Auth State Logic

Implemented in `src/Context/AuthContext.jsx`.

Current state:

```js
const [token, setToken] = useState(null);
```

On initial mount:

```js
const token = localStorage.getItem('token');
setToken(token !== null ? token : null);
```

Provided context value:

```js
{
  token,
  setToken
}
```

Angular equivalent:

```ts
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'token';
  private readonly userNameKey = 'UserName';
  private tokenSubject = new BehaviorSubject<string | null>(this.getToken());

  token$ = this.tokenSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  register(data: RegisterRequest): Observable<any> {
    return this.http.post(`${environment.apiBaseUrl}/auth/signup`, data);
  }

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiBaseUrl}/auth/signin`, data).pipe(
      tap((res) => {
        localStorage.setItem(this.tokenKey, res.token);
        localStorage.setItem(this.userNameKey, res.user.name);
        this.tokenSubject.next(res.token);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.tokenSubject.next(null);
    this.router.navigate(['/login']);
  }
}
```

Recommended Angular interfaces:

```ts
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
```

## Protected Routes

Implemented in `src/components/Protected/ProtectedRoute.jsx`.

Current logic:

```js
if (localStorage.getItem('token') == null) {
  return <Navigate to='/login' />;
}
return children;
```

Protected React routes:

- `/products`
- `/product-details/:id`
- `/categories`
- `/brands`
- `/cart`
- `/allorders`
- `/checkout/:id`

Angular equivalent guard:

```ts
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
```

Use it on the same protected routes in Angular.

## Logout Logic

Implemented in `src/components/Navbar/Navbar.jsx`.

Current behavior:

```js
localStorage.removeItem("token");
setToken(null);
navigate("/login");
```

Note: `UserName` is not removed by the current logout logic. To copy the exact behavior, only remove `token`. For cleaner behavior in a new app, also remove `UserName`.

## Authenticated Request Header

The API expects a custom header named `token`.

Do this:

```http
token: jwt-token-here
```

Do not use this unless the backend is changed:

```http
Authorization: Bearer jwt-token-here
```

Angular interceptor equivalent:

```ts
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        token
      }
    })
  );
};
```

If you use this interceptor globally, it will add the `token` header to every request after login. That is acceptable for this API, but you can also restrict it to cart/order endpoints if desired.

## Authenticated Cart Endpoints

Implemented in `src/Context/CartContext.jsx`.

Every cart request sends:

```js
headers: {
  token: localStorage.getItem('token')
}
```

### Add Product To Cart

```http
POST https://ecommerce.routemisr.com/api/v1/cart
token: jwt-token-here
Content-Type: application/json
```

Body:

```json
{
  "productId": "product-id"
}
```

Current app updates:

- `numOfCartItems` from `response.data.numOfCartItems`
- `products` from `response.data.products`
- `totalCartPrice` from `response.data.totalCartPrice`

### Get User Cart

```http
GET https://ecommerce.routemisr.com/api/v1/cart
token: jwt-token-here
```

Current app updates:

- `numOfCartItems` from `response.data.numOfCartItems`
- `products` from `response.data.data.products`
- `totalCartPrice` from `response.data.data.totalCartPrice`
- `cartId` from `response.data.data._id`

### Update Cart Product Count

```http
PUT https://ecommerce.routemisr.com/api/v1/cart/:productId
token: jwt-token-here
Content-Type: application/json
```

Body:

```json
{
  "count": 2
}
```

### Delete Product From Cart

```http
DELETE https://ecommerce.routemisr.com/api/v1/cart/:productId
token: jwt-token-here
```

### Clear Cart

```http
DELETE https://ecommerce.routemisr.com/api/v1/cart
token: jwt-token-here
```

## Authenticated Order Endpoints

Implemented in:

- `src/components/Checkout/Checkout.jsx`
- `src/components/AllOrders/AllOrders.jsx`

### Create Cash Order

```http
POST https://ecommerce.routemisr.com/api/v1/orders/:cartId
token: jwt-token-here
Content-Type: application/json
```

Body:

```json
{
  "shippingAddress": {
    "details": "Street and building",
    "phone": "01012345678",
    "city": "Cairo"
  }
}
```

Current behavior:

- On success, resets checkout form.
- Navigates to `/allorders` after 2 seconds.
- Clears the cart UI locally using `clearCartUI()`.

### Create Card Checkout Session

```http
POST https://ecommerce.routemisr.com/api/v1/orders/checkout-session/:cartId?url=https://localhost:5173
token: jwt-token-here
Content-Type: application/json
```

Body:

```json
{
  "shippingAddress": {
    "details": "Street and building",
    "phone": "01012345678",
    "city": "Cairo"
  }
}
```

Current React code passes this query parameter:

```js
params: {
  url: 'https://localhost:5173'
}
```

Current behavior:

- On success, clears the cart UI locally.
- Redirects the browser to `response.data.session.url`.

For Angular, replace `https://localhost:5173` with the Angular app origin if payment redirect should return to the Angular app.

### Get User Orders

```http
GET https://ecommerce.routemisr.com/api/v1/orders/user/:userId
```

Current behavior:

- Reads `token` from `localStorage`.
- Decodes the JWT with `jwt-decode`.
- Uses `decoded.id` as `userId`.
- Calls `/orders/user/:userId`.
- This request does not send the `token` header in the current React code.

Angular equivalent:

```ts
import { jwtDecode } from 'jwt-decode';

getUserIdFromToken(): string | null {
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    const decoded = jwtDecode<{ id: string }>(token);
    return decoded.id;
  } catch {
    return null;
  }
}
```

## Checkout Validation

Current checkout form validation:

- `details`: required, min 5, max 100
- `phone`: required, must match `^01[0-9]{9}$`
- `city`: required, must match `^[A-Za-z \u0600-\u06FF]+$`, min 2, max 30
- `paymentMethod`: required, expected value is `cash` or `card`

## Angular Implementation Checklist

1. Set `environment.apiBaseUrl` to `https://ecommerce.routemisr.com/api/v1`.
2. Create an `AuthService` with `register`, `login`, `logout`, `getToken`, and `isAuthenticated`.
3. Store login token under `localStorage` key `token`.
4. Store user name under `localStorage` key `UserName` if the Angular UI needs the same welcome message.
5. Add an auth guard that redirects unauthenticated users to `/login`.
6. Add an HTTP interceptor that sends the token using header name `token`.
7. Decode the JWT when loading user orders and call `/orders/user/:userId`.
8. Use the same validation rules for register, login, and checkout forms.
9. On logout, remove at least `token`. Remove `UserName` too if you want cleaner behavior than the current React app.

## Review Notes And Risks

These are observations from the current React implementation:

- The app stores JWTs in `localStorage`. This is simple and matches the existing app, but it is exposed to JavaScript if an XSS issue exists.
- Protected routes only check whether `localStorage.getItem('token')` exists. They do not verify token expiration or validity before allowing the route.
- Logout removes `token` but leaves `UserName` in storage.
- `addProductToCart` reads `token` from React context, while other cart methods read from `localStorage`. This can create temporary inconsistency if context has not hydrated yet.
- The login flow calls `getUserCart()` after a fixed 3 second delay. In Angular, it is better to call cart loading immediately after the login token is stored.
- The card checkout return URL is hardcoded to `https://localhost:5173`. Change this for the Angular app.
- The orders page trusts the decoded JWT only to extract `userId`. It does not handle expired tokens beyond catching decode failures.

