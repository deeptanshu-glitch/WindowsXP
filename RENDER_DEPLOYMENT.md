# Render Deployment Guide

This project is configured for deployment on Render.com. Follow these steps to deploy both the backend and frontend.

## Prerequisites

- Render.com account
- MongoDB Atlas account (for database)
- Gemini API key (for Clippy AI features)

## Deployment Structure

The project uses a monorepo structure:
- `/backend` - Express.js server
- `/frontend` - React + Vite SPA

## Step-by-Step Deployment

### 1. Backend Service Setup

1. Create a new Web Service on Render
2. Connect your Git repository
3. Configure the service:
   - **Name**: `hack-backend`
   - **Environment**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Region**: Choose your preferred region

4. Add Environment Variables (in Render Dashboard):
   - `NODE_ENV` = `production`
   - `PORT` = `8000`
   - `MONGODB_URI` = (your MongoDB connection string)
   - `ACCESS_TOKEN_SECRET` = (generate a random string)
   - `REFRESH_TOKEN_SECRET` = (generate a random string)
   - `GEMINI_API_KEY` = (your Gemini API key)

5. Deploy and note the service URL (e.g., `https://hack-backend.onrender.com`)

### 2. Frontend Service Setup

1. Create a new Web Service on Render
2. Connect your Git repository
3. Configure the service:
   - **Name**: `hack-frontend`
   - **Environment**: Node
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Start Command**: `cd frontend && npm run preview`
   - **Region**: Same as backend (for lower latency)

4. Add Environment Variables:
   - `VITE_BACKEND_URL` = `https://hack-backend.onrender.com` (or your backend service URL)
   - `NODE_ENV` = `production`

5. Deploy

### 3. Verify Deployment

- Test the frontend URL
- Try authentication (login/register)
- Test file manager operations
- Verify Clippy AI chat works

## Local Development

To run locally:

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (in another terminal)
cd frontend
npm install
npm run dev
```

Access at `http://localhost:5173`

## Troubleshooting

### "Cannot find module" error
- Ensure `backend/package.json` has correct `start` script pointing to `src/index.js`
- Check that `NODE_ENV` is set to `production`

### API connection fails
- Verify `VITE_BACKEND_URL` is set correctly in frontend
- Check CORS headers in backend `app.js`
- Ensure backend service is running and accessible

### Database connection fails
- Verify `MONGODB_URI` format: `mongodb+srv://username:password@cluster.mongodb.net/dbname`
- Ensure IP whitelist allows Render IPs

### File uploads not working
- Check storage directory permissions
- Verify `/backend/storage` is writable
- Consider using a cloud storage service (Cloudinary) for production

## Environment Variables Reference

See `.env.example` files in both `backend/` and `frontend/` directories.
