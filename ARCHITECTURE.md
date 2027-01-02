# Architecture

## System Overview

WinXP Reborn is a two-process web application with a React single-page frontend and an Express backend. MongoDB stores account and virtual filesystem metadata. File contents and upload buffers are persisted under server storage directories.

```mermaid
flowchart TD
    subgraph Client
        A[React SPA]
        B[Desktop Window Manager]
        C[Yjs Notepad State]
    end

    subgraph Server
        D[Express REST API]
        E[Socket.IO Server]
        F[JWT Middleware]
        G[Gemini Tool Router]
    end

    H[(MongoDB)]
    I[(User Storage Directories)]
    J[Gemini API]

    A --> D
    B --> A
    C <--> E
    D --> F
    D --> H
    D --> I
    D --> G --> J
    E --> F
    E --> H
    E --> I
```

## Frontend

The desktop owns open-window state and z-order. `XPWindow` provides drag, resize, maximize, minimize, close, and edge snapping behavior. Individual applications remain React components mounted inside those windows.

The virtual filesystem UI delegates mutations to REST endpoints. It maintains local selection and clipboard state while metadata and file contents remain server-owned.

The Notepad opens a Yjs `Y.Text` and connects to a document-specific Socket.IO room. Local edits generate Yjs updates; the server applies updates, broadcasts changes, debounces saves, and writes the current text to disk.

## Backend

Express separates route, controller, model, middleware, and utility concerns. Protected routes validate JWT cookies or bearer tokens. User identifiers are applied to filesystem queries to prevent cross-owner access.

Important middleware:

- CORS with environment-configurable origins
- Cookie parsing
- API and authentication rate limits
- Request logging
- Central error handler
- Uploads stream to per-user disk storage with file-count and size limits, avoiding whole-upload buffering in memory

## Authentication

Login creates an access token and refresh token in HTTP-only cookies. Refresh rotates the refresh token and replaces it in MongoDB. Logout removes the cookies and revokes the stored refresh token.

## Collaboration

```mermaid
sequenceDiagram
    participant N as Notepad
    participant S as Socket.IO
    participant A as Access Check
    participant Y as Yjs Document
    participant F as File Storage

    N->>S: document:join(documentId)
    S->>A: Verify owner or shared permission
    A-->>S: read or write
    S->>Y: Load or create Y.Doc
    S-->>N: document state and permission
    N-->>S: Yjs binary update
    S->>Y: Apply update
    S-->>N: Broadcast update
    S->>F: Debounced save
```

## Clippy

Gemini credentials remain on the backend. Gemini receives function declarations for strict tool names and argument shapes. Tools are executed against MongoDB and disk storage using the authenticated user ID. Deletion requires an expiring server-side confirmation record.

## Scalability and trade-offs

- Server disk storage is simple and suitable for a portfolio deployment, but not horizontally scalable across instances.
- MongoDB stores metadata; object storage is the natural future replacement for disk files.
- Yjs updates are maintained in process, so a restart loses unpersisted in-memory state. Debounced saves reduce this window.
- Socket.IO rooms are suitable for a small deployment; Redis adapters and a persistent collaboration broker are required for horizontal scaling.
- The 100 MB quota is enforced for authenticated uploads and is an application limit, not a storage-provider guarantee.

## Deployment

Docker Compose runs MongoDB, Express, and an nginx-served frontend. nginx serves the SPA and supports client-side routes.
