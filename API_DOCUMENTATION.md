# API Documentation

Base URLs:

- Development frontend proxy/backend: `http://localhost:8000`
- Authentication and file routes use cookies or `Authorization: Bearer <access-token>`

All protected responses use JSON and may return the centralized error shape:

```json
{
  "success": false,
  "message": "Error description"
}
```

## Health

### `GET /api/health`

Public health response:

```json
{
  "status": "ok",
  "service": "winxp-reborn-backend",
  "timestamp": "2026-12-29T00:00:00.000Z"
}
```

## Authentication

### `POST /api/v1/users/register`

```json
{
  "username": "student",
  "password": "minimum-eight-chars"
}
```

### `POST /api/v1/users/login`

Returns an access token and sets HTTP-only access/refresh cookies.

### `POST /api/v1/users/logout`

Protected. Revokes the refresh token and clears cookies.

### `POST /api/v1/users/refresh`

Rotates refresh tokens and returns a new access token.

### `GET /api/auth/me`

Returns:

```json
{
  "authenticated": true,
  "user": {}
}
```

or `authenticated: false`.

## Files

All routes below require authentication.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/files` | List active owned items |
| GET | `/api/files/search?q=notes` | Search names |
| GET | `/api/files/recycle-bin` | List soft-deleted items |
| GET | `/api/files/usage` | Return quota usage |
| GET | `/api/files/versions/:id` | List file versions |
| GET | `/api/files/access/:id` | Return document sharing permission |
| GET | `/api/files/download/:id` | Download file content |
| POST | `/api/files/folder` | Create folder |
| POST | `/api/files/file` | Create empty file |
| POST | `/api/files/upload` | Multipart file upload |
| PUT | `/api/files/edit/:id` | Replace file text content |
| PUT | `/api/files/rename/:id` | Rename item |
| PUT | `/api/files/move` | Move item into a folder |
| POST | `/api/files/copy` | Copy item and descendants |
| POST | `/api/files/restore/:id` | Restore recycle-bin item |
| POST | `/api/files/share/:id` | Share a file by username |
| DELETE | `/api/files/:id` | Soft delete item |
| DELETE | `/api/files/permanent/:id` | Permanently delete item |

Create requests use JSON with `name` and optional `parent`:

```json
{
  "name": "Semester 4",
  "parent": null
}
```

Uploads use multipart field name `files`, with up to ten files and a 25 MB per-file limit.

## Clippy

### `POST /api/chat`

Protected. Sends a natural-language message:

```json
{
  "message": "Find all my DBMS notes",
  "history": []
}
```

Destructive tools may respond with:

```json
{
  "reply": "Move file to the Recycle Bin?",
  "confirmation": {
    "id": "confirmation-id",
    "action": "delete",
    "name": "file.txt"
  }
}
```

### `POST /api/chat/confirm`

```json
{
  "confirmationId": "confirmation-id",
  "approved": true
}
```

Confirmations expire after five minutes and are bound to the authenticated user.
