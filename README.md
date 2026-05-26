# SevenX Recruit

[Repository](https://github.com/devderrickshema/sevenxproject)

A full-stack job recruitment platform built with React, Node.js, Express, and MongoDB. Features AI-powered job recommendations, a multi-step application flow, and a complete admin panel.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Seed Data](#seed-data)
- [Deployment](#deployment)
- [Architecture Notes](#architecture-notes)

---

## Features

**Candidate-facing**
- Browse and search jobs with filters (type, experience level, location, salary)
- AI-powered job recommendations using TF-IDF cosine similarity on skills, title, and location
- Multi-step job application form with resume upload (PDF/Word, 5 MB limit)
- Application tracking dashboard with real-time status updates
- Profile management with skills, preferences, and social links
- Dark / light mode, persisted across sessions

**Admin panel**
- Dashboard with key metrics and status breakdowns
- Full CRUD for job listings
- User management with activate / suspend controls
- Application pipeline management with inline status updates
- Detailed application viewer with cover letter, resume download, and status history

**Platform**
- JWT authentication with role-based access control (candidate / admin)
- Rate limiting, helmet security headers, and CORS configuration
- Centralized error handling and Mongoose validation
- Responsive design across all screen sizes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Forms | react-hook-form, Zod |
| HTTP | Axios with request/response interceptors |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JSON Web Tokens (JWT), bcryptjs |
| File Upload | Multer (disk storage) |
| Security | helmet, express-rate-limit, cors |
| Notifications | react-hot-toast |

---

## Project Structure

```
sevenx-recruit/
├── client/                   # React + Vite frontend
│   ├── src/
│   │   ├── api/              # Axios instance + service wrappers
│   │   ├── components/       # Reusable UI components
│   │   │   ├── jobs/         # JobCard, JobFilters
│   │   │   ├── layout/       # Navbar, Footer
│   │   │   └── ui/           # Design system (Spinner, Modal, Badge, etc.)
│   │   ├── context/          # AuthContext, ThemeContext
│   │   ├── pages/            # Route-level components
│   │   │   └── admin/        # Admin panel pages
│   │   └── utils/            # Helper functions
│   └── ...config files
└── server/                   # Node.js + Express backend
    ├── controllers/          # Request handlers
    ├── middleware/            # Auth, error handler, file upload
    ├── models/               # Mongoose schemas
    ├── routes/               # Express routers
    ├── seed/                 # Database seed script
    └── utils/                # JWT helpers, recommendation engine
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or [Atlas](https://www.mongodb.com/cloud/atlas))

### 1. Clone the repository

```bash
git clone https://github.com/your-username/sevenx-recruit.git
cd sevenx-recruit
```

### 2. Set up the backend

```bash
cd server
cp .env.example .env
# Edit .env with your values (see Environment Variables below)
npm install
npm run dev
```

The API server starts on `http://localhost:5000`.

### 3. Seed the database (optional)

```bash
cd server
node seed/seedData.js
```

This creates two candidate accounts, one admin account, 8 job listings, and 2 sample applications. See [Seed Data](#seed-data) for credentials.

### 4. Set up the frontend

```bash
cd client
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000
npm install
npm run dev
```

The frontend starts on `http://localhost:5173`.

---

## Environment Variables

### Server (`server/.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/sevenx` |
| `JWT_SECRET` | Secret for signing JWTs (min 32 chars) | `your-super-secret-key-here` |
| `JWT_EXPIRES_IN` | JWT expiry duration | `7d` |
| `CLIENT_URL` | Frontend origin for CORS | `http://localhost:5173` |
| `MAX_FILE_SIZE` | Resume upload limit in bytes | `5242880` |

### Client (`client/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000` |

---

## API Reference

All authenticated routes require `Authorization: Bearer <token>` header.

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | None | Register a new user |
| POST | `/api/auth/login` | None | Login and receive JWT |
| GET | `/api/auth/me` | Required | Get current user |
| PUT | `/api/auth/update-password` | Required | Change password |

**Register request body:**
```json
{
  "firstName": "Alice",
  "lastName": "Smith",
  "email": "alice@example.com",
  "password": "Password@123",
  "role": "candidate"
}
```

**Login response:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "user": { "_id": "...", "firstName": "Alice", "role": "candidate" }
}
```

---

### Jobs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/jobs` | Optional | List jobs with search/filter/pagination |
| GET | `/api/jobs/filters` | None | Get distinct filter options |
| GET | `/api/jobs/recommended` | Required | Get personalized recommendations |
| GET | `/api/jobs/:id` | Optional | Get single job |
| POST | `/api/jobs` | Admin | Create job |
| PUT | `/api/jobs/:id` | Admin | Update job |
| DELETE | `/api/jobs/:id` | Admin | Delete job |

**GET `/api/jobs` query parameters:**

| Param | Type | Description |
|---|---|---|
| `search` | string | Full-text search on title, company, description |
| `jobType` | string | Filter by job type |
| `experienceLevel` | string | Filter by experience level |
| `location` | string | Filter by location (partial match) |
| `salaryMin` | number | Minimum salary filter |
| `isRemote` | boolean | Remote jobs only |
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 10, max: 50) |
| `sortBy` | string | Sort field (default: `createdAt`) |
| `sortOrder` | string | `asc` or `desc` |

---

### Applications

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/applications` | Candidate | Submit application (`multipart/form-data`) |
| GET | `/api/applications/my` | Candidate | Get own applications |
| GET | `/api/applications/:id` | Candidate/Admin | Get application by ID |
| PATCH | `/api/applications/:id/withdraw` | Candidate | Withdraw application |

**POST `/api/applications` — form fields:**

| Field | Type | Required |
|---|---|---|
| `resume` | file | Yes |
| `firstName` | string | Yes |
| `lastName` | string | Yes |
| `email` | string | Yes |
| `phone` | string | Yes |
| `location` | string | Yes |
| `currentTitle` | string | Yes |
| `yearsOfExperience` | number | Yes |
| `coverLetter` | string | Yes |
| `expectedSalary` | number | No |
| `noticePeriod` | string | No |
| `linkedinUrl` | string | No |
| `portfolioUrl` | string | No |

---

### Users

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/users/profile` | Required | Get own profile |
| PUT | `/api/users/profile` | Required | Update profile |

---

### Admin

All admin routes require admin role.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Analytics summary |
| GET | `/api/admin/users` | List all users (paginated) |
| PATCH | `/api/admin/users/:id/toggle-status` | Activate / suspend user |
| GET | `/api/admin/applications` | List all applications (paginated) |
| PATCH | `/api/admin/applications/:id/status` | Update application status |

---

## Seed Data

After running `node seed/seedData.js`:

| Role | Email | Password |
|---|---|---|
| Admin | admin@sevenx.com | Admin@123 |
| Candidate | alice@example.com | Password@123 |
| Candidate | bob@example.com | Password@123 |

Alice has React/Node.js skills set in San Francisco — the recommendation engine will match her against relevant seeded jobs.

---

## Deployment

### Frontend → Vercel

1. Push `client/` to a GitHub repo (or deploy from monorepo root with root directory set to `client`)
2. Set environment variable `VITE_API_URL` to your deployed API URL
3. Set build command: `npm run build`, output directory: `dist`

### Backend → Render / Railway

1. Push `server/` to GitHub
2. Set all environment variables from `server/.env.example`
3. Start command: `node server.js`
4. Ensure `uploads/resumes/` directory is writable (or swap Multer for cloud storage in production)

### Database → MongoDB Atlas

1. Create a free M0 cluster
2. Whitelist your server's IP (or `0.0.0.0/0` for development)
3. Use the connection string as `MONGODB_URI`

> **Note:** For production resume storage, replace Multer disk storage with an S3-compatible service (AWS S3, Cloudflare R2) via `multer-s3`.

---

## Architecture Notes

### Recommendation Engine

Located at `server/utils/recommendationEngine.js`. Uses a lightweight TF-IDF cosine similarity approach:

1. Tokenizes candidate skills and job skill/title keywords
2. Builds term vectors for both candidate and each job
3. Computes cosine similarity between vectors
4. Adds bonus scores for location match (+15) and job type preference match (+10)
5. Returns jobs sorted by score, exposed as `matchScore` (0–100) on each result

### Authentication Flow

- On login/register, server signs a JWT containing `{ id, role }` with configurable expiry
- Client stores token in `localStorage` and attaches it to every request via Axios default headers
- `protect` middleware verifies the token; `authorize(...roles)` guards role-specific routes
- On 401 response, Axios interceptor clears local storage and redirects to `/login`

### Error Handling

`server/middleware/errorHandler.js` catches all unhandled errors and normalizes:
- Mongoose `CastError` → 400 Invalid ID
- Mongoose `ValidationError` → 400 with field messages
- MongoDB duplicate key (11000) → 400 duplicate entry
- All others → 500 with message in development, generic message in production
