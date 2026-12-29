# Performance Baseline

This baseline records repository build measurements only. Browser runtime and
server performance must be measured separately in a deployed environment.

## Phase 9 baseline

Measurement date: 2026-12-29

| Check | Result |
|---|---:|
| Frontend lint | Passed |
| Frontend production build | Passed |
| Frontend main bundle | 515.94 kB minified |
| Frontend main bundle gzip | 164.56 kB |
| Backend syntax checks | Passed |
| Automated backend tests | 3/3 passing |
| Playwright tests | 2/2 passing |
| Docker Compose parse | Passed |

## Measurement method

These values come from the Vite production build. They are not a load-test,
benchmark, or deployed-user measurement. No performance claim should be made
from this file alone.

## Next measurements

- Lighthouse desktop/mobile score on a deployed HTTPS origin
- P95 API latency for file and authentication routes
- MongoDB query latency
- Real browser heap/Navigation Timing data from user sessions
