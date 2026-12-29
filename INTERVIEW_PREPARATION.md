# Interview Preparation

## One-minute project pitch

WinXP Reborn is a full-stack browser desktop that recreates Windows XP and provides persistent virtual applications. I built the React desktop and window manager, Express/MongoDB user and file APIs, Yjs/Socket.IO collaborative editing, a virtual terminal, and Gemini tool routing. The project emphasizes authorization, real persistence, and honest separation of measured and simulated metrics.

## Architecture decisions

### React window manager

The desktop uses a window map keyed by unique window ID. Each window stores minimized state and z-index. This avoids global DOM z-index rules and makes taskbar, focus, and close behavior consistent.

Trade-off: window state is local to the React process. Persisting every window layout would improve resume-on-reload behavior but would add complexity outside the core virtual filesystem.

### MongoDB plus disk storage

MongoDB stores names, ownership, hierarchy, sharing, and version metadata. Disk storage holds file content. This is easy to deploy and reason about.

Trade-off: disk storage is not inherently multi-instance-safe. Object storage would be a better production replacement.

### Yjs and Socket.IO

Yjs provides CRDT conflict handling for text updates. Socket.IO provides room transport, presence, reconnection, and server events.

Trade-off: in-memory Yjs state is not durable without the debounce save. A Redis-backed broker and durable document snapshot store would improve horizontal scaling.

### Gemini function tools

Clippy sends only validated tool names and arguments to backend business functions. The user is never given a shell or arbitrary filesystem authority.

Trade-off: external model latency and function-call quality require fallbacks and confirmation gates.

### JWT sessions

Access tokens are short-lived, refresh tokens are HTTP-only and rotated, and logout revokes the stored refresh token.

Trade-off: refresh-token lookup adds a database read to refresh. It allows server-side revocation.

## Engineering challenges

- Preventing moves that create filesystem cycles
- Keeping soft deletion reversible while permanent deletion remains destructive
- Distinguishing HTTP success from `/api/auth/me` authentication state
- Applying Yjs updates without text cursor regressions
- Keeping model function calls owner-scoped
- Preserving XP appearance while making keyboard and responsive behavior usable

## Questions you can answer

1. How do you prevent cross-user file access?
2. How does soft delete differ from permanent delete?
3. Why use Yjs instead of last-write-wins text updates?
4. How does refresh-token rotation improve security?
5. How does the virtual terminal prevent host command execution?
6. What would you change first for horizontal scaling?
7. How do you identify measured versus simulated Task Manager metrics?
8. How would you replace disk storage with object storage?
9. Why is permission validation in the backend important for collaboration?
10. How does Docker Compose isolate development dependencies?
