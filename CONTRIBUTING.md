# Contributing

## Setup

Use Node.js 22 or newer and create local environment files from the `.env.example` templates.

```powershell
cd backend
npm ci
npm run dev

cd ../frontend
npm ci
npm run dev
```

Never commit real secrets or personal user data.

## Working rules

- Preserve the existing React and Express architecture unless a change requires otherwise.
- Keep virtual filesystem operations server-authorized.
- Never expose Gemini keys or allow the terminal to execute host commands.
- Update `IMPLEMENTATION_PLAN.md` for significant progress.
- Add tests for behavior changes.
- Keep Windows XP visual identity unless a change improves accessibility.

## Validation

```powershell
cd frontend
npm run lint
npm run build
npm run test:e2e

cd ../backend
npm test
```

## Pull requests

Include:

- Problem and implementation summary
- Tests run
- Screenshots for UI changes
- Security or migration concerns
- Updated documentation
