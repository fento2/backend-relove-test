## Description

Miniproject relove

## Project setup

```bash
$ npm install
```

## setup environment variable

### Server Port

```
PORT=8000
```

### MongoDB URI (ganti sesuai setup lokal atau cloud)

```
MONGO_URI=mongodb://127.0.0.1:27017/auth_db`
```

### JWT Secret untuk Access Token

```
JWT_ACCESS_SECRET=your_access_secret_here
```

### JWT Secret untuk Refresh Token

```
JWT_REFRESH_SECRET=your_refresh_secret_here
```

### Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## API Endpoints

### POST /auth/register

- Body: { email: string, password: string }
- Response: 201 Created / 409 Conflict

### POST /auth/login

- Body: { email: string, password: string }
- Response: 200 OK { accessToken, refreshToken, role } / 401 Unauthorized

### POST /auth/refresh

- Body: { refreshToken: string }
- Response: 200 OK { accessToken} / 401 Unauthorized

### GET /users/me

- Headers: Authorization: Bearer <accessToken>
- Response: 200 OK { id, email, role } / 401 Unauthorized

### GET /users/all (admin only)

- Headers: Authorization: Bearer <accessToken>
- Response: 200 OK [ {id,email,role}, ... ] / 403 Forbidden

### Keputusan Desain

- Password hash menggunakan bcrypt dengan salt supaya lebih aman dan tidak mudah ditebak.
- JWT digunakan untuk access token & refresh token, refresh token disimpan di client.
- Access token memiliki expiry 15 menit, refresh token 7 hari.
- Endpoint `/users/me` hanya bisa diakses user sendiri, `/users/all` hanya untuk admin.
- Error handling konsisten menggunakan status code HTTP: 401 untuk unauthorized, 409 untuk duplicate email.
- Role-based guard untuk membatasi akses endpoint admin.
- Struktur project modular: `auth`, `users`, `common/utils`.
- Semua konfigurasi sensitif (JWT secret, MongoDB URI) di `.env`.
- Frontend & backend dipisah, komunikasi via REST API dengan fetch.
