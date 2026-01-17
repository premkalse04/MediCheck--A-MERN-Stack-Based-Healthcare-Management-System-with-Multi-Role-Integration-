# Single Port Setup Documentation

This document explains the changes made to run the entire application (frontend + backend) on a single port in both development and production.

## Overview

The application now runs on a **single port** (default: 5000). The backend Express server serves both:
1. API routes (starting with `/api`)
2. Frontend static files (built React app)

## Files Changed

### 1. `src/api/axios.js`
**Change:** Updated baseURL from hardcoded `http://localhost:5000` to relative path `/api`

**Why:**
- In production, the frontend is served from the same origin as the backend
- Relative paths work automatically without configuration
- In development, Vite's proxy handles the routing (see `vite.config.js`)

**Before:**
```javascript
baseURL: 'http://localhost:5000',
```

**After:**
```javascript
baseURL: '/api', // Relative path - works in both dev and production
```

### 2. `backend/server.js`
**Changes:**
1. Removed duplicate route registration (`authRoutes` was registered twice)
2. Reordered middleware and routes for proper request handling
3. Fixed static file serving to come AFTER API routes
4. Fixed React Router catch-all route to properly handle client-side routing
5. Changed 404 handler to only apply to API routes (not frontend routes)

**Why:**
- API routes must be registered BEFORE static file serving
- React Router needs all non-API routes to serve `index.html`
- Error handlers must come after all routes
- 404 handler for API routes should not interfere with frontend routing

**Key Structure:**
```
1. Middleware (CORS, JSON parsing, etc.)
2. Static file serving (uploads)
3. API Routes (/api/*)
4. Frontend static files (if dist exists)
5. React Router catch-all (serve index.html for non-API routes)
6. Error handling middleware
7. 404 handler (API routes only)
```

### 3. `vite.config.js`
**Change:** Added proxy configuration for development

**Why:**
- In development, Vite runs on port 5173, backend on 5000
- Proxy forwards `/api/*` and `/uploads/*` requests to backend
- This allows using relative paths in code even during development

**Added:**
```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    },
    '/uploads': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    },
  },
}
```

### 4. `src/pages/Login.jsx`
**Change:** Updated API endpoint from `/api/auth/login` to `/auth/login`

**Why:**
- Axios baseURL is already `/api`, so endpoints should be relative to that
- `/auth/login` + baseURL `/api` = `/api/auth/login`

### 5. `src/pages/Register.jsx`
**Change:** Updated API endpoint from `/api/auth/register` to `/auth/register`

**Why:** Same as above - relative to axios baseURL

### 6. `src/pages/RegisterPatient.jsx`
**Changes:**
1. Replaced `fetch` with `api` (axios instance)
2. Removed hardcoded API_URL
3. Updated error handling to match other pages

**Why:**
- Consistency with other pages
- Better error handling via axios
- Uses relative paths automatically

### 7. `package.json`
**Change:** Added `dev:server` script

**Why:** Allows running backend server separately during development if needed

## How It Works

### Development Mode

1. **Frontend Dev Server (Vite):**
   ```bash
   npm run dev
   ```
   - Runs on port 5173 (Vite default)
   - Vite proxy forwards `/api/*` requests to `http://localhost:5000`
   - Frontend code uses relative paths (`/api/auth/login`)

2. **Backend Server (optional in dev):**
   ```bash
   npm run dev:server
   ```
   - Runs on port 5000
   - Only needed if testing backend separately

### Production Mode

1. **Build Frontend:**
   ```bash
   npm run build
   ```
   - Creates `dist/` folder with static files

2. **Start Server:**
   ```bash
   npm start
   ```
   - Builds frontend AND starts backend server
   - Backend serves:
     - API routes: `/api/*`
     - Static files: everything from `dist/`
     - React Router: all non-API routes serve `index.html`
   - Everything runs on **port 5000** (or PORT env variable)

## Request Flow

### Development:
```
Browser → Vite (5173) → Proxy → Backend (5000) [for /api/*]
Browser → Vite (5173) → Frontend [for everything else]
```

### Production:
```
Browser → Express (5000) → API Routes [for /api/*]
Browser → Express (5000) → Static Files [for assets]
Browser → Express (5000) → index.html [for React Router routes]
```

## API Calls

All API calls now use relative paths:

```javascript
// ✅ Correct (uses axios with baseURL: '/api')
await api.post('/auth/login', data);

// ❌ Wrong (includes /api prefix - becomes /api/api/auth/login)
await api.post('/api/auth/login', data);
```

## Benefits

1. **Single Port:** Everything runs on one port (5000)
2. **No CORS Issues:** Same origin in production
3. **Simpler Deployment:** One server process to manage
4. **Works Everywhere:** Development and production use same code paths
5. **React Router Works:** All routes properly handled, including refresh

## Testing

1. **Development:**
   - Run `npm run dev`
   - Frontend at `http://localhost:5173`
   - API calls proxied to backend on port 5000

2. **Production (locally):**
   - Run `npm start`
   - Everything at `http://localhost:5000`
   - API: `http://localhost:5000/api/health`
   - Frontend: `http://localhost:5000`

3. **Verify:**
   - API routes work: `/api/health`, `/api/auth/login`, etc.
   - Frontend loads: `/`, `/login`, `/register`
   - React Router works: navigate, then refresh page (should still work)
   - Static assets load: CSS, JS, images from `/assets/*`

## Troubleshooting

1. **404 on refresh:**
   - Ensure static file serving comes AFTER API routes
   - Check that catch-all route serves `index.html`

2. **API calls fail:**
   - In dev: Ensure backend is running on port 5000
   - In prod: Ensure build created `dist/` folder
   - Check axios baseURL is `/api` (not `/api/api`)

3. **CORS errors:**
   - Should not happen in production (same origin)
   - In dev, ensure Vite proxy is configured correctly

## Environment Variables

No changes needed! The setup works with or without `VITE_API_URL`:
- If set: Can override for special cases
- If not set: Uses relative paths (recommended)

