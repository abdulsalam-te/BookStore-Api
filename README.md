# BookStore API

A RESTful API for managing books and authors, with JWT access-token + refresh-token authentication and role-based access control.

Built with **TypeScript**, **Express 5**, **Prisma 7** and **PostgreSQL**.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [API conventions](#api-conventions)
- [Endpoints](#endpoints)
- [Data model](#data-model)
- [Authorization rules](#authorization-rules)
- [Security](#security)
- [Testing](#testing)


## Features

- Full CRUD for books and authors
- Sign up, sign in and log out with JWT access tokens and rotating refresh tokens
- Ownership rules: users can change only the books they own
- Admin role with a statistics endpoint
- Request validation with Zod, with clear field-level error messages
- Pagination and filtering on the book list
- Consistent JSON response envelope: `{ "success": boolean, "message": string, "data"?: any }` / `{ "success": false, "error": { "code": string, "message": string, "field"?: string } }`
- Layered architecture (routes → controllers → services)

## Tech stack

| Concern | Choice |
|---|---|
| Language | TypeScript (strict mode, ES modules) |
| Framework | Express 5 |
| Database | PostgreSQL |
| ORM | Prisma 7 with the `pg` driver adapter |
| Validation | Zod |
| Password hashing | bcryptjs |
| Tests | None configured |

## Project structure

```
src/
├── app.ts                  # Builds the Express app (middleware + routes). Does not listen.
├── server.ts               # Starts the server, handles graceful shutdown
├── config/
│   ├── env.ts              # Validates and exports environment variables
│   ├── rate-limit.ts       # Express rate-limiters (signin, api)
│   └── cors.config.ts      # CORS options
├── common/
│   └── App-error.ts        # AppError class with status-code helpers
├── controllers/            # HTTP only: read the request, call a service, send the response
│   ├── books.controller.ts
│   ├── authors.controller.ts
│   └── auth.controller.ts
├── lib/
│   └── auth.ts             # JWT access/refresh token helpers (sign, verify, rotate)
├── middleware/
│   ├── auth.ts             # requireAuth, requireRole, checkOwnership
│   ├── error.middleware.ts # Central error handler
│   ├── logger.middleware.ts# Winston request logger
│   └── validate.middleware.ts # Runs a Zod schema against body / params / query
├── routes/                 # One file per resource + index aggregator
│   ├── index.ts            # Mounts routers under /api/v1
│   ├── books.route.ts
│   ├── authors.route.ts
│   ├── auth.route.ts
│   └── admin.ts
├── schemas/                # Zod schemas for params, query and body
│   ├── user.schema.ts
│   ├── book.schema.ts
│   └── author.schema.ts
├── services/               # Business rules (ownership, uniqueness, not-found)
│   ├── books.service.ts
│   ├── authors.service.ts
│   ├── auth.service.ts
│   └── user.service.ts
└── utils/
    ├── prisma.ts           # Prisma client + connect/disconnect
    └── logger.ts           # Winston logger
prisma/
├── schema.prisma
└── migrations/             # SQL migration folders
```

**Request flow:** `route → auth → validate → controller → service → database`

| Layer | Does | Must not |
|---|---|---|
| Route | Maps URL + method to middleware and a controller | Contain logic |
| Controller | Reads validated input, calls one service, sends the response | Query the database |
| Service | Applies business rules, throws `AppError` | Touch `req` / `res` |

## Getting started

### Prerequisites

- Node.js 22.18 or newer
- PostgreSQL 14 or newer (local install or Docker)

### Setup

```bash
git clone https://github.com/abdulsalam-te/BookStore-Api.git
cd BookStore-Api
npm install

cp .env.example .env          # then edit DATABASE_URL and ACCESS_CODE
npm run prisma:generate           # generate the Prisma client
npm run prisma:migrate        # create and apply migrations
npm run dev                   # http://localhost:4000
```

Check that it works:

```bash
curl http://localhost:4000/health
```

### Run PostgreSQL with Docker (optional)

```bash
docker run --name bookstore-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=bookstore \
  -p 5432:5432 -d postgres:16
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bookstore
```

## Environment variables

All variables are validated at startup (`src/config/env.ts`). The server refuses to start if one is missing or invalid.

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | yes | none | PostgreSQL connection string (`postgresql://user:pass@host:5432/db`) |
| `PORT` | no | `4000` | Port the server listens on |
| `NODE_ENV` | no | `development` | `development`, `staging` or `production`. Production enables `Secure` cookies |
| `CORS_ORIGIN` | no | `http://localhost:3000` | Allowed front-end origin |
| `ACCESS_CODE` | yes | none | JWT signing secret (min 32 characters) |


## Scripts

| Command | What it does |
|---|---|
| `npm run prisma:migrate` | Create and apply a new migration (development) |
| `npm run prisma:generate` | Generate the Prisma client | 
| `npm run dev` | Start with file watching (tsx watch src/server.ts) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build |
| `npm run typecheck` | Type-check without emitting files |

## API conventions

**Base URL:** `/api/v1`. **Format:** JSON requests and responses (`Content-Type: application/json`).

### Success responses

```json
{ "success": true, "message": "...", "data": { } }
```

List responses return `data` as an array.

`204 No Content` responses have no body.

### Error responses

Every error has the same shape:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "field": "price"
  }
}
```

`field` appears only for validation errors. Internal error messages are never sent to the client; they are logged on the server.

### Status codes

| Status | `code` | When |
|---|---|---|
| 200 | | Read or update succeeded |
| 201 | | Resource created |
| 204 | | Delete succeeded |
| 400 | `VALIDATION_ERROR` | Invalid body, params or query |
| 401 | `UNAUTHORIZED` | Not signed in, bad credentials, or expired token |
| 403 | `FORBIDDEN` | Signed in but not allowed (not the owner, not an admin) |
| 404 | `NOT_FOUND` | Resource or route does not exist |
| 409 | `CONFLICT` | Duplicate email |
| 429 | `RATE_LIMITED` | Too many requests (signin: 10/15min, API: 300/min). **Note:** Response is `{ "error": "Too many attempts - try again later" }` (not standard envelope) |
| 500 | `INTERNAL_ERROR` | Unexpected server error |

### Authentication

The API uses **JWT access tokens** with a rotating refresh token stored as a hash.

1. `POST /api/v1/auth/signup` creates an account.
2. `POST /api/v1/auth/signin` validates credentials and returns a JSON `accessToken` (expires in 15 minutes) while setting an `refresh` cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production, 7-day max age). Only the **SHA-256 hash** of the refresh token is stored in the database.
3. Protected routes require an `Authorization: Bearer <accessToken>` header and attach `req.user`.
4. `POST /api/v1/auth/refresh` rotates the refresh token and issues a new access token.
5. `POST /api/v1/auth/logout` clears the refresh cookie.

Send the access token in the `Authorization: Bearer <token>` header on protected requests.

### Pagination

`GET /api/v1/books/all` accepts `limit` (default `10`, maximum `100`) and `authorId`.

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | none | Health check |
| POST | `/api/v1/auth/signup` | none | Create an account |
| POST | `/api/v1/auth/signin` | none | Sign in (returns `accessToken`, sets `refresh` cookie) |
| POST | `/api/v1/auth/refresh` | none | Rotate the refresh token |
| POST | `/api/v1/auth/logout` | none | Clear the refresh cookie |
| GET | `/api/v1/user` | user | Current user |
| GET | `/api/v1/books` | none | Book API welcome message |
| GET | `/api/v1/books/all` | none | List books (paginated, filterable) |
| GET | `/api/v1/books/find/:id` | none | Get one book |
| POST | `/api/v1/books/new` | user | Create a book |
| PATCH | `/api/v1/books/:id` | owner or admin | Update a book |
| DELETE | `/api/v1/books/:id` | admin | Delete a book |
| GET | `/api/v1/authors/all` | none | List authors |
| GET | `/api/v1/authors/:id` | none | Get one author |
| POST | `/api/v1/authors/add` | user | Create an author |
| PATCH | `/api/v1/authors/update/:id` | user | Update an author |
| DELETE | `/api/v1/authors/delete/:id` | admin | Delete an author |
| GET | `/api/v1/admin/stats` | admin | Book count |

### Auth

#### `POST /api/v1/auth/signup`

| Field | Rules |
|---|---|
| `name` | optional, trimmed |
| `email` | required, valid email, stored lowercase, unique |
| `password` | required, minimum 8 characters |

```json
// 201 Created
{ "success": true, "message": "Account created", "data": { "id": "...", "email": "...", "name": "..." } }
```

Errors: `400` validation, `409` email already registered.

#### `POST /api/v1/auth/signin`

Body: `{ "email": "...", "password": "..." }`. Returns `{ "success": true, "data": { "accessToken": "...", "expiresIn": 900 } }` and sets the `refresh` cookie.

Errors: `400` validation, `401` wrong email or password. The message is the same for both cases so attackers cannot tell which accounts exist.

#### `POST /api/v1/auth/refresh`

Rotates the refresh token (read from the `refresh` cookie) and returns `{ "success": true, "message": "Token refreshed", "data": { "accessToken": "...", "expiresAt": 900 } }` plus a new `refresh` cookie. Errors: `401` if no valid refresh token.

#### `POST /api/v1/auth/logout`

Clears the `refresh` cookie. Returns `200` with `{ "success": true, "message": "Logged out", "data": null }`. Errors: `401` when not signed in.

#### `GET /api/v1/user`

Returns the signed-in user: `{ "success": true, "message": "User retrieved", "data": { "id": "...", "email": "...", "name":"...", "role": "..." } }`. Requires `Authorization: Bearer <accessToken>`. Errors: `401`.

### Books

A book object:

```json
{
  "id": "cmxabc123",
  "title": "Things Fall Apart",
  "price": "12.99",
  "authorId": "cmxdef456",
  "ownerId": "cmxghi789",
  "createdAt": "2026-11-01T10:00:00.000Z"
}
```

`price` is returned as a **string** so no precision is lost. Send it as a number.

#### `GET /api/v1/books`

Returns a welcome message: `{ "success": true, "message": "Welcome to the book API" }`.

#### `GET /api/v1/books/all`

| Query | Rules | Description |
|---|---|---|
| `limit` | integer 1 to 100 | Items per page (default `10`) |
| `authorId` | string | Only books by this author |

Returns `200` with `data` as an array.

#### `GET /api/v1/books/find/:id`

Returns `200` with the book. Errors: `404` if not found.

#### `POST /api/v1/books/new`

| Field | Rules |
|---|---|
| `title` | required, trimmed, at least 2 characters |
| `price` | required, number greater than 0 |
| `mode` | `"existing"` or `"new"` (default `"existing"`) |
| `authorId` | required when `mode` is `"existing"` |
| `author` | required when `mode` is `"new"`; `{ "name": "..." }` |

`ownerId` is **never** accepted from the client. It is set from the signed-in user's JWT token. Unknown fields are rejected with `400`.

Returns `201` with `{ "success": true, "message": "Book created", "data": { ...book } }`. Errors: `400`, `401`.

#### `PATCH /api/v1/books/:id`

Body: any of `title`, `price`, `authorId` (at least one). Ownership cannot be transferred. Accessible by the book's owner or an admin. Returns `200` with `{ "success": true, "message": "Book updated", "data": { ...book } }`. Errors: `400`, `401`, `403` (not the owner or an admin), `404`.

#### `DELETE /api/v1/books/:id`

Admin only. Returns `204` (no body). Errors: `401`, `403`, `404`.

### Authors

An author object: `{ "id": "cmxabc123", "name": "Chinua Achebe" }`.

- `GET /api/v1/authors/all` lists authors. Returns `200` with `{ "success": true, "message": "Authors retrieved", "data": [...] }`.
- `GET /api/v1/authors/:id` returns one author. Returns `200` with `{ "success": true, "message": "Author retrieved", "data": { ...author } }`.
- `POST /api/v1/authors/add` body: `{ "name": "..." }` (at least 2 characters). Requires sign-in. Returns `201` with `{ "success": true, "message": "Author created", "data": { ...author } }`.
- `PATCH /api/v1/authors/update/:id` body: `{ "name": "..." }`. Requires sign-in. Returns `200` with `{ "success": true, "message": "Author updated", "data": { ...author } }`.
- `DELETE /api/v1/authors/delete/:id` Admin only. Returns `204` (no body).

### Admin

#### `GET /api/v1/admin/stats`

Admin only. Returns the book count:

```json
57
```

Errors: `401`, `403`.

## Data model

```
User 1 ──< Book >── 1 Author
User 1 ──< RefreshToken
User 1 ──< Session
```

| Model | Field | Type | Notes |
|---|---|---|---|
| **User** | `id` | String | Primary key, `cuid()` |
| | `email` | String | Unique |
| | `name` | String? | Optional |
| | `passwordHash` | String | bcrypt hash, never returned |
| | `role` | String | `USER` (default) or `ADMIN` |
| | `books` | Book[] | Relation |
| | `sessions` | Session[] | Relation |
| | `refreshToken` | RefreshToken[] | Relation |
| **Author** | `id` | String | Primary key, `cuid()` |
| | `name` | String | |
| | `books` | Book[] | Relation |
| **Book** | `id` | String | Primary key, `cuid()` |
| | `title` | String | |
| | `price` | Decimal @db.Decimal(10, 2) | |
| | `authorId` | String | FK to Author |
| | `ownerId` | String | FK to User |
| | `author` | Author | Relation |
| | `owner` | User | Relation |
| | `createdAt` | DateTime | Default `now()` |
| **Session** | `id` | String | Primary key, `cuid()` |
| | `tokenHash` | String | Unique, SHA-256 hash |
| | `userId` | String | FK to User |
| | `createdAt` | DateTime | Default `now()` |
| | `expiresAt` | DateTime | |
| | `user` | User | Relation |
| **RefreshToken** | `id` | String | Primary key, `cuid()` |
| | `userId` | String | FK to User |
| | `tokenHash` | String | Unique |
| | `expiresAt` | DateTime | |
| | `createdAt` | DateTime | Default `now()` |
| | `user` | User | Relation |

## Authorization rules

| Action | Anonymous | User | Owner of the book | Admin |
|---|---|---|---|---|
| Read books and authors | yes | yes | yes | yes |
| Create a book or author | no | yes | yes | yes |
| Update a book | no | no | yes | yes |
| Delete a book | no | no | no | yes |
| Update an author | no | yes | no | yes |
| Delete an author | no | no | no | yes |
| View `/api/v1/admin/stats` | no | no | no | yes |

**Authentication** answers "who are you?" (`401` if unknown). **Authorization** answers "are you allowed?" (`403` if not).

The first admin must be created by inserting a User row with `role: "ADMIN"` directly. There is no public way to become an admin.

## Security

- Passwords are hashed with bcrypt; plain passwords are never stored or logged
- Refresh tokens are random and stored only as SHA-256 hashes
- Cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production
- Every request body, param and query value is validated; unknown fields are rejected, which prevents mass assignment
- Ownership is checked on the server using the JWT Bearer token, never using ids sent by the client
- `helmet` sets secure headers; signin is rate-limited; CORS allows only `CORS_ORIGIN`
- Error responses never include stack traces or database messages

## Testing

No test suite is configured in this repository.

## Runnable example

Start the API (see [Getting started](#getting-started)) and run:

```bash
# 1. Health check
curl http://localhost:4000/health

# 2. Sign up
curl -X POST http://localhost:4000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"secret123","name":"Alice"}'

# 3. Sign in (returns accessToken, sets refresh cookie)
curl -X POST http://localhost:4000/api/v1/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"secret123"}' -c cookies.txt

# 4. Use access token for protected route
curl -X GET http://localhost:4000/api/v1/user \
  -H "Authorization: Bearer <ACCESS_TOKEN_FROM_STEP_3>"

# 5. Create a book (requires sign-in)
curl -X POST http://localhost:4000/api/v1/books/new \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"title":"Things Fall Apart","price":12.99,"mode":"new","author":{"name":"Chinua Achebe"}}'

# 6. List books
curl "http://localhost:4000/api/v1/books/all?limit=5"

# 7. Refresh token (uses refresh cookie from step 3)
curl -X POST http://localhost:4000/api/v1/auth/refresh \
  -b cookies.txt

# 8. Logout
curl -X POST http://localhost:4000/api/v1/auth/logout \
  -b cookies.txt
```

Replace `<ACCESS_TOKEN>` with the token from the signin response. The `-c cookies.txt` / `-b cookies.txt` flags handle the `refresh` cookie automatically.


