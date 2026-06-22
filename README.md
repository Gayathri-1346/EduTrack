# 🎓 EduTrack — Student Academic Tracker

EduTrack is a full-stack academic management and performance tracking platform for students and academic administrators. It provides a visual dashboard for results, mid-term marks, backlog progress, trend analytics, and PDF academic reports.

The project is structured as a monorepo with an Express/Node.js backend integrated with Supabase (PostgreSQL & Auth) and a React/Vite frontend.

---

## 📌 Current Project Status (Where We Stopped)

### 1. Backend (Fully Implemented & Verified)
*   **Authentication Flow:** Completely configured using **Supabase Auth** (JWT validation).
*   **API Routes:** Implemented public endpoints for signup/login and protected endpoints (JWT required) for logout/profile retrieval.
*   **Middlewares:**
    *   `authMiddleware.js`: Intercepts and validates the Supabase Bearer token, attaching student metadata to the request object.
    *   `errorMiddleware.js`: Handles 404 route resolution and global Express exceptions.
*   **Environment Settings:** Configured `.env` matching the active Supabase project database instance.
*   **Testing:** Server startup verified on `http://localhost:5000`.

### 2. Frontend (Scaffolded - Empty Files)
*   The folder structure is created (including folders for `components`, `context`, `layouts`, `pages`, `routes`, and `services`).
*   Core configuration and configuration files (`package.json`, `index.html`, `vite.config.js`) currently exist as **empty (0-byte) files**.
*   **Next Steps:** Initialize the frontend package configuration, set up React and Vite dependencies, configure React Router, and integrate the auth APIs.

---

## 🛠 Tech Stack

*   **Frontend:** React 18, Vite, React Router, Context API (for global auth state).
*   **Backend:** Node.js (ES Modules), Express.js.
*   **Database & Auth:** Supabase (PostgreSQL database, native GoTrue auth).
*   **Security:** JWT verification, Express Rate Limiter, CORS protection.

---

## 📁 Folder Structure

```
EduTrack/
├── backend/
│   ├── .env                        # Environment configuration
│   ├── nodemon.json                # Nodemon watcher settings
│   ├── package.json                # Backend dependencies and scripts
│   └── src/
│       ├── app.js                  # Express app setup and middleware configuration
│       ├── server.js               # Entry point, HTTP server listener
│       ├── config/
│       │   └── supabase.js         # Supabase client initialization
│       ├── controllers/
│       │   ├── authController.js   # Logic for signup, login, logout, and self profile
│       │   └── ...                 # Other features (analytics, results, backlogs, etc.)
│       ├── middleware/
│       │   ├── authMiddleware.js   # JWT authentication verifier
│       │   └── errorMiddleware.js  # Global error and 404 handler
│       └── routes/
│           └── authRoutes.js       # Auth API route registration
├── frontend/
│   ├── index.html                  # Main entry page (currently empty)
│   ├── package.json                # Project dependencies (currently empty)
│   ├── vite.config.js              # Vite config (currently empty)
│   └── src/
│       ├── App.jsx                 # Root component
│       ├── main.jsx                # DOM mounting script
│       ├── index.css               # Global stylesheets
│       ├── context/
│       │   └── AuthContext.jsx     # Auth state context
│       ├── services/
│       │   └── api.js              # Axios/Fetch client wrapper
│       └── pages/
│           ├── Login.jsx           # Sign Up & Sign In component
│           └── ...                 # Other dashboards & tables
└── database/
    └── schema.sql                  # PostgreSQL DB Schema setup
```

---

## 🚀 How to Run the Project

### 1. Run the Backend

Navigate to the `backend` directory:
```bash
cd backend
```

Create a `.env` file based on the template below:
```env
SUPABASE_URL="https://vjnwjgztndrecaaoeaoo.supabase.co"
SUPABASE_KEY="your-supabase-anon-key"
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Install backend dependencies:
```bash
npm install
```

Start the development server (runs with nodemon):
```bash
npm run dev
```
The server will boot up at `http://localhost:5000`. You can perform a health check by visiting `http://localhost:5000/health`.

---

### 2. Run the Frontend

Since the frontend contains empty files, you need to first initialize/populate the files with package configurations.

Navigate to the `frontend` directory:
```bash
cd frontend
```

#### Step A: Populate `package.json`
Write the following content into `frontend/package.json`:
```json
{
  "name": "edutrack-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.23.1",
    "axios": "^1.7.2",
    "lucide-react": "^0.395.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "vite": "^5.2.11"
  }
}
```

#### Step B: Populate `vite.config.js`
Write the following configuration in `frontend/vite.config.js`:
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true
  }
});
```

#### Step C: Populate `index.html`
Write the base HTML shell in `frontend/index.html`:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>EduTrack - Student Academic Tracker</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

#### Step D: Install & Run
Run the commands below to download the modules and spin up the hot-reload React dev server:
```bash
npm install
npm run dev
```
The client dashboard will open at `http://localhost:5173`.

---

## 🔐 Authentication API Specifications

All endpoints are prefixed with the base path `/api/auth`.

### 1. User Sign Up
Creates a login credential inside Supabase Auth and inserts a corresponding student record in the database `students` table.

*   **URL Path:** `/api/auth/signup`
*   **HTTP Method:** `POST`
*   **Content-Type:** `application/json`
*   **Request Body JSON Schema:**
    ```json
    {
      "email": "student@example.com",
      "password": "securePassword123",
      "roll_no": "22CS104",
      "name": "Jane Doe",
      "branch": "Computer Science",
      "current_year": 3
    }
    ```
*   **Response (Success — 201 Created):**
    ```json
    {
      "success": true,
      "message": "Account created successfully. Please check your email to verify your account before logging in.",
      "data": {
        "user": {
          "id": "supabase-uuid-string",
          "email": "student@example.com",
          "roll_no": "22CS104",
          "name": "Jane Doe",
          "branch": "Computer Science",
          "current_year": 3
        }
      }
    }
    ```
*   **Common Errors:**
    *   `400 Bad Request`: Missing inputs or invalid year.
    *   `409 Conflict`: A student with the same `roll_no` or `email` already exists.
    *   `500 Internal Server Error`: Database insertion failed.

*   **Curl Example:**
    ```bash
    curl -X POST http://localhost:5000/api/auth/signup \
      -H "Content-Type: application/json" \
      -d '{"email":"student@example.com","password":"securePassword123","roll_no":"22CS104","name":"Jane Doe","branch":"Computer Science","current_year":3}'
    ```

---

### 2. User Login
Verifies credentials against Supabase Auth. On verification success, returns access and refresh JWT tokens alongside student profile metadata.

*   **URL Path:** `/api/auth/login`
*   **HTTP Method:** `POST`
*   **Content-Type:** `application/json`
*   **Request Body JSON Schema:**
    ```json
    {
      "email": "student@example.com",
      "password": "securePassword123"
    }
    ```
*   **Response (Success — 200 OK):**
    ```json
    {
      "success": true,
      "message": "Login successful.",
      "data": {
        "access_token": "eyJhbGciOiJIUzI1Ni...",
        "refresh_token": "dGhpcyBpcyBhIHJlZn...",
        "expires_in": 3600,
        "token_type": "Bearer",
        "user": {
          "id": "supabase-uuid-string",
          "email": "student@example.com",
          "roll_no": "22CS104",
          "name": "Jane Doe",
          "branch": "Computer Science",
          "current_year": 3,
          "cgpa": null
        }
      }
    }
    ```
*   **Common Errors:**
    *   `400 Bad Request`: Email or password field missing.
    *   `401 Unauthorized`: Invalid credentials (incorrect password or email).
    *   `403 Forbidden`: Email has not been confirmed/verified yet.

*   **Curl Example:**
    ```bash
    curl -X POST http://localhost:5000/api/auth/login \
      -H "Content-Type: application/json" \
      -d '{"email":"student@example.com","password":"securePassword123"}'
    ```

---

### 3. User Logout
Logs out the current active session from Supabase.

*   **URL Path:** `/api/auth/logout`
*   **HTTP Method:** `POST`
*   **Headers:**
    ```
    Authorization: Bearer <access_token>
    ```
*   **Response (Success — 200 OK):**
    ```json
    {
      "success": true,
      "message": "Logged out successfully."
    }
    ```
*   **Curl Example:**
    ```bash
    curl -X POST http://localhost:5000/api/auth/logout \
      -H "Authorization: Bearer eyJhbGciOiJIUzI1Ni..."
    ```

---

### 4. Fetch Profile Details
Fetches profile info of the currently logged-in student decoded from the JWT token.

*   **URL Path:** `/api/auth/me`
*   **HTTP Method:** `GET`
*   **Headers:**
    ```
    Authorization: Bearer <access_token>
    ```
*   **Response (Success — 200 OK):**
    ```json
    {
      "success": true,
      "data": {
        "id": "supabase-uuid-string",
        "roll_no": "22CS104",
        "name": "Jane Doe",
        "email": "student@example.com",
        "branch": "Computer Science",
        "current_year": 3,
        "cgpa": 8.56,
        "created_at": "2026-06-20T10:00:00.000Z"
      }
    }
    ```
*   **Common Errors:**
    *   `401 Unauthorized`: No token provided or token expired.
    *   `404 Not Found`: Profile mismatch in database.

---

## 🗄 Database Design Schema

Make sure your Supabase PostgreSQL instance matches the schema tables below.

```sql
-- Students profile metadata
CREATE TABLE public.students (
  roll_no character varying NOT NULL,
  name character varying NOT NULL,
  email character varying UNIQUE,
  branch character varying NOT NULL,
  current_year integer CHECK (current_year >= 1 AND current_year <= 4),
  cgpa numeric,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT students_pkey PRIMARY KEY (roll_no)
);

-- Semester-wise SGPA tracking
CREATE TABLE public.semesters (
  id bigint NOT NULL DEFAULT nextval('semesters_id_seq'::regclass),
  roll_no character varying NOT NULL,
  academic_year integer NOT NULL CHECK (academic_year >= 1 AND academic_year <= 4),
  semester integer NOT NULL CHECK (semester = ANY (ARRAY[1, 2])),
  sgpa numeric,
  CONSTRAINT semesters_pkey PRIMARY KEY (id),
  CONSTRAINT semesters_roll_no_fkey FOREIGN KEY (roll_no) REFERENCES public.students(roll_no)
);

-- Subject registry catalog
CREATE TABLE public.subjects (
  subject_code character varying NOT NULL,
  subject_name character varying NOT NULL,
  credits integer NOT NULL,
  CONSTRAINT subjects_pkey PRIMARY KEY (subject_code)
);

-- Subject-wise grades and results
CREATE TABLE public.results (
  id bigint NOT NULL DEFAULT nextval('results_id_seq'::regclass),
  roll_no character varying NOT NULL,
  subject_code character varying NOT NULL,
  academic_year integer NOT NULL,
  semester integer NOT NULL,
  marks integer,
  grade character varying,
  status character varying CHECK (status::text = ANY (ARRAY['PASS'::character varying, 'BACKLOG'::character varying]::text[])),
  CONSTRAINT results_pkey PRIMARY KEY (id),
  CONSTRAINT results_roll_no_fkey FOREIGN KEY (roll_no) REFERENCES public.students(roll_no),
  CONSTRAINT results_subject_code_fkey FOREIGN KEY (subject_code) REFERENCES public.subjects(subject_code)
);
```

---

## 🤝 Contributing

1. Create a branch: `git checkout -b feature/your-feature-name`
2. Commit changes: `git commit -m 'Implement your changes'`
3. Push changes: `git push origin feature/your-feature-name`
4. Submit a Pull Request for review.
