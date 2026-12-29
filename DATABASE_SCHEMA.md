# Database Schema

## User

Collection: `users`

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `username` | String | Required, unique, normalized, 3-50 characters |
| `passwordHash` | String | bcrypt hash |
| `refreshToken` | String | Select false; revoked/rotated on logout and refresh |
| `createdAt` | Date | Mongoose timestamp |
| `updatedAt` | Date | Mongoose timestamp |

Index:

- Unique `{ username: 1 }`

## File

Collection: `files`

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String | Required, trimmed, maximum 255 characters |
| `type` | Enum | `file` or `folder` |
| `parent` | ObjectId | Reference to parent file/folder, or null |
| `owner` | ObjectId | Required reference to user |
| `path` | String | Physical storage filename |
| `size` | Number | Bytes |
| `mimeType` | String | Upload or text MIME type |
| `deletedAt` | Date/null | Soft-delete marker |
| `versions` | Array | Stored snapshot paths, sizes, timestamps |
| `sharedWith` | Array | `{ user, permission }` |
| `createdAt` | Date | Creation time |
| `updatedAt` | Date | Last metadata update |

Indexes:

- `{ owner: 1, parent: 1, deletedAt: 1 }`
- `{ owner: 1, name: 1 }`
- `{ owner: 1 }`
- `{ deletedAt: 1 }`

## Storage layout

Physical files are stored in:

```text
storage/<user-id>/<generated-storage-name>
```

The database owns logical names and hierarchy. Physical names protect the original upload name from becoming a filesystem path.

## Relationships

```mermaid
erDiagram
    USER ||--o{ FILE : owns
    FILE ||--o{ FILE : contains
    FILE ||--o{ VERSION : has
    USER }o--o{ FILE : shares

    USER {
        ObjectId _id
        string username
        string passwordHash
        string refreshToken
    }
    FILE {
        ObjectId _id
        string name
        string type
        ObjectId parent
        ObjectId owner
        string path
        number size
        date deletedAt
    }
    VERSION {
        string path
        number size
        date createdAt
    }
```

## Authorization rules

- Normal listing excludes `deletedAt != null`.
- File operations match both item ID and owner, except explicitly shared collaboration access.
- Folder moves prevent cycles by walking the destination parent chain.
- Permanent deletion removes metadata and physical snapshots only after ownership is established.
