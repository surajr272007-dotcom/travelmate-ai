# TravelMate AI

> **Plan Smarter. Travel Better. Spend Less.**  
> Your intelligent, budget-first travel companion for India.

## Architecture Overview

TravelMate AI is structured as a clean monorepo with separate **Next.js (App Router)** frontend and **Node.js + Express + Socket.io** backend applications:

- **Frontend (`frontend/`)**: Next.js, React, TypeScript, Tailwind CSS (deployable to Vercel).
- **Backend (`backend/`)**: Node.js, Express.js, TypeScript, Socket.io, Mongoose, JWT + bcryptjs + HTTP-only cookies (deployable to Render).
- **Database**: MongoDB Atlas.
- **Default Currency**: Indian Rupee (`INR`).

## Setup & Local Development

### 1. Install dependencies
```bash
npm run install:all
```

### 2. MongoDB Atlas Setup
1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow your IP address (or `0.0.0.0/0` for development) under **Network Access**.
3. Copy your MongoDB connection string (`mongodb+srv://<username>:<password>@...`).

### 3. Configure Environment Variables
Copy the example files and fill in real values (never commit `.env` files):

- `frontend/.env.example` → `frontend/.env.local`
  - `NEXT_PUBLIC_API_URL=http://localhost:5000`
- `backend/.env.example` → `backend/.env`
  - `PORT=5000`
  - `FRONTEND_URL=http://localhost:3000`
  - `MONGODB_URI=your_mongodb_atlas_connection_string`
  - `JWT_SECRET=a_strong_random_secret_key`
  - `JWT_EXPIRES_IN=7d`
  - `NODE_ENV=development`
  - `GEMINI_API_KEY=your_google_gemini_api_key` (for AI stage)

### 4. Run Applications Independently
```bash
# Start Backend (http://localhost:5000)
npm run dev:backend

# Start Frontend (http://localhost:3000)
npm run dev:frontend
```

## Implemented API Endpoints

- `GET /api/health` — Backend health, database connection status, and Socket.io status.
- `POST /api/auth/register` — Register a new user, hash password with `bcryptjs`, and set HTTP-only JWT cookie.
- `POST /api/auth/login` — Authenticate user and set HTTP-only JWT cookie.
- `POST /api/auth/logout` — Clear authentication cookie.
- `GET /api/auth/me` — Return currently authenticated user (protected).
- `PUT /api/users/profile` — Update user name, home city, bio, and phone (protected).
- `PUT /api/users/preferences` — Update chatbot name, theme, currency (`INR`), default budget, and travel style (protected).
