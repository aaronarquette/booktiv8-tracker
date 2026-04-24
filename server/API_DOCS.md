# Booktiv8 Server API Documentation

## Base Information

- Base URL: `http://localhost:{PORT}`
- Content-Type: `application/json`
- Authentication: JWT Bearer token for protected endpoints
- Main router mount: `/`

## Environment Variables

- `PORT`: Server port
- `JWT_SECRET`: Secret for signing/verifying JWT
- `GOOGLE_CLIENT_ID`: Google OAuth audience ID
- `GEMINI_API_KEY`: Gemini API key used for book summary generation

## Authentication

Protected endpoints require header:

```http
Authorization: Bearer <access_token>
```

If token is missing/invalid, API returns:

- `401 Unauthorized`
- Body:

```json
{
  "message": "Invalid token"
}
```

## Error Format

All errors return JSON:

```json
{
  "message": "error message"
}
```

Global error mappings:

- `400 Bad Request`
  - Sequelize validation / unique constraint errors
  - Custom `BadRequest`
- `401 Unauthorized`
  - `JsonWebTokenError`
  - Custom `Unauthorized`
- `403 Forbidden`
  - Custom `Forbidden`
- `404 Not Found`
  - Custom `NotFound`
- `500 Internal Server Error`
  - Unhandled errors

---

## Public Endpoints

## 1) Register

- Method: `POST`
- Path: `/auth/register`
- Auth: No

Request body:

```json
{
  "username": "aaron",
  "email": "aaron@example.com",
  "password": "secret123"
}
```

Validation rules:

- `username`: required, non-empty
- `email`: required, non-empty, valid email, unique
- `password`: required, non-empty, minimum length 6

Success response:

- `201 Created`

```json
{
  "id": 1,
  "username": "aaron",
  "email": "aaron@example.com"
}
```

Possible errors:

- `400` validation/unique errors

## 2) Login

- Method: `POST`
- Path: `/auth/login`
- Auth: No

Request body:

```json
{
  "email": "aaron@example.com",
  "password": "secret123"
}
```

Success response:

- `200 OK`

```json
{
  "access_token": "<jwt>"
}
```

Possible errors:

- `401` invalid email or password

## 3) Google Login

- Method: `POST`
- Path: `/auth/google-login`
- Auth: No

Required header:

```http
access_token_google: <google_id_token>
```

Success response (intended behavior):

- `200 OK`

```json
{
  "access_token": "<jwt>",
  "status": "new"
}
```

or

```json
{
  "access_token": "<jwt>",
  "status": "existing"
}
```

Possible errors:

- `401` invalid/missing Google token
- `500` unhandled server error

---

## Protected Endpoints

All endpoints below require `Authorization: Bearer <access_token>`.

## A. Search API

### 1) Search Books by Title

- Method: `GET`
- Path: `/search/title`

Query params:

- `q` (required): title/keyword
- `limit` (optional): supported values `10`, `20`, `30` (defaults to `10`)
- `page` (optional): page number (defaults to `1`)

Example:

```http
GET /search/title?q=harry+potter&limit=10&page=1
```

Success response:

- `200 OK`

```json
{
  "page": 1,
  "books": [
    {
      "bookTitle": "Harry Potter and the Philosopher's Stone",
      "bookAuthor": "J. K. Rowling",
      "workId": "OL82563W",
      "bookId": "OL26331930M",
      "coverId": 123456,
      "iaId": "harrypotterphilo00rowl",
      "isbn": "9780747532699",
      "publishYear": 1997,
      "availableInIA": true
    }
  ],
  "totalPages": 87,
  "totalBooks": 870
}
```

Possible errors:

- `400` if `q` missing
- `400` if `limit` is not numeric
- `400` if `page` is invalid

### 2) Get Book Description by Work ID

- Method: `GET`
- Path: `/search/desc/:workId`

Path params:

- `workId` (required), example: `OL27491W`

Success response (intended):

- `200 OK`

```json
{
  "workId": "OL27491W",
  "bookTitle": "The War of the Ring",
  "bookDesc": "Book description text..."
}
```

Possible errors:

- `400` missing `workId`
- `404` work not found in Open Library
- `500` unhandled server error

## B. MyBooks API

### Data Shape (`MyBook`)

Returned `MyBook` objects may contain:

```json
{
  "id": 1,
  "UserId": 1,
  "ChatId": null,
  "bookTitle": "The War of the Ring",
  "bookAuthor": "J.R.R. Tolkien",
  "bookDesc": "...",
  "workId": "OL27491W",
  "bookId": "OL7603614M",
  "coverId": 14625634,
  "iaId": "warofring0000tolk",
  "isbn": "9780618083596",
  "availableInIA": true,
  "isReading": true,
  "notes": "...",
  "createdAt": "2026-04-24T10:00:00.000Z",
  "updatedAt": "2026-04-24T10:00:00.000Z"
}
```

### 1) Get All My Books

- Method: `GET`
- Path: `/mybooks/`

Success response:

- `200 OK`
- Array of `MyBook`

```json
[
  {
    "id": 1,
    "bookTitle": "The War of the Ring"
  }
]
```

Notes:

- If no records exist, API currently returns `200` with `[]` (not `404`).

### 2) Get My Book by Internal ID

- Method: `GET`
- Path: `/mybooks/:id`

Path params:

- `id`: internal `MyBook.id`

Success response:

- `200 OK`
- `MyBook` object

Possible errors:

- `404` if record not found or not owned by current user

### 3) Get AI Summary for My Book

- Method: `GET`
- Path: `/mybooks/:id/summary`

Path params:

- `id`: internal `MyBook.id`

Success response:

- `200 OK`

```json
{
  "summary": "3-5 sentence summary text"
}
```

Possible errors:

- `404` if record not found or not owned by current user
- `500` if Gemini/API processing fails

### 4) Add Book to My Collection

- Method: `POST`
- Path: `/mybooks/:id/add`

Path params:

- `id`: Open Library **book ID** (example: `OL7603614M`)

Request body:

- None

Success response:

- `200 OK`

```json
{
  "id": 11,
  "message": "Book added to your collection"
}
```

Possible errors:

- `400` model validation errors
- `404` book not found on Open Library
- `500` unhandled server error

### 5) Toggle Reading Status

- Method: `PATCH`
- Path: `/mybooks/:id/status`

Path params:

- `id`: internal `MyBook.id`

Behavior:

- Toggles `isReading` boolean

Success response:

- `200 OK`

```json
{
  "message": "Book status updated to Reading"
}
```

or

```json
{
  "message": "Book status updated to Completed"
}
```

Possible errors:

- `404` if record not found or not owned by current user

### 6) Update Notes

- Method: `PATCH`
- Path: `/mybooks/:id/notes`

Path params:

- `id`: internal `MyBook.id`

Request body:

```json
{
  "notes": "My reading notes here"
}
```

Success response:

- `200 OK`

```json
{
  "message": "Book notes updated successfully"
}
```

Possible errors:

- `404` if record not found or not owned by current user

### 7) Delete Book from Collection

- Method: `DELETE`
- Path: `/mybooks/:id`

Path params:

- `id`: internal `MyBook.id`

Success response:

- `200 OK`

```json
{
  "message": "Book removed from your collection"
}
```

Possible errors:

- `404` if record not found or not owned by current user

---

## Quick cURL Examples

Register:

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"aaron","email":"aaron@example.com","password":"secret123"}'
```

Login:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"aaron@example.com","password":"secret123"}'
```

Search title (protected):

```bash
curl -X GET "http://localhost:3000/search/title?q=tolkien&limit=10&page=1" \
  -H "Authorization: Bearer <access_token>"
```

Add book (protected):

```bash
curl -X POST "http://localhost:3000/mybooks/OL7603614M/add" \
  -H "Authorization: Bearer <access_token>"
```

---

## Known Caveats in Current Controller Implementation

- `POST /auth/google-login`
  - Uses unresolved variables (`payload`, error forwarding variable mismatch), which can cause runtime `500`.
- `GET /search/desc/:workId`
  - Uses `data` outside its scoped block after Axios call; this can cause runtime `500` despite valid input.
  
These caveats do not change route contracts, but can affect runtime behavior.