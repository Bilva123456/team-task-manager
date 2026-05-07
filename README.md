# 🚀 TeamTask — Team Task Manager

A production-ready full-stack team task management application with role-based access control, built with **FastAPI + React + Tailwind CSS**.

---

## 📸 Screenshots

> _After setup, screenshots can be added here_

| Dashboard | Tasks | Projects |
|-----------|-------|----------|
| ![Dashboard](screenshots/dashboard.png) | ![Tasks](screenshots/tasks.png) | ![Projects](screenshots/projects.png) |

---

## ✨ Features

- 🔐 **JWT Authentication** — signup, login, secure token-based sessions
- 👥 **Role-Based Access Control** — Admin vs Member permissions
- 📁 **Project Management** — create, edit, delete projects with member management
- ✅ **Task Management** — full CRUD with status tracking, priorities, and due dates
- ⚠️ **Overdue Highlighting** — visual alerts for past-due tasks
- 🔍 **Search & Filter** — filter tasks by status, priority, and keyword
- 📊 **Dashboard Stats** — completion rates, overdue counts, progress bar
- 📱 **Responsive UI** — works on desktop and mobile
- 🌱 **Seed Data** — demo accounts for quick testing

---

## 🛠 Tech Stack

### Backend
| Tool | Purpose |
|------|---------|
| **FastAPI** | High-performance async API framework |
| **SQLAlchemy 2** | ORM for database models |
| **PostgreSQL** | Production relational database |
| **Pydantic v2** | Request/response validation |
| **python-jose** | JWT token creation & verification |
| **passlib/bcrypt** | Secure password hashing |

### Frontend
| Tool | Purpose |
|------|---------|
| **React 18** | UI library |
| **Vite** | Fast build tool |
| **Tailwind CSS** | Utility-first styling |
| **Axios** | HTTP client with interceptors |
| **React Router v6** | Client-side routing |
| **react-hot-toast** | Toast notifications |
| **lucide-react** | Icon library |
| **date-fns** | Date formatting and comparison |

---

## 📁 Project Structure

```
team-task-manager/
├── backend/
│   ├── main.py                 # FastAPI app entry point
│   ├── requirements.txt
│   ├── Procfile               # Railway/Heroku deployment
│   ├── .env.example
│   └── app/
│       ├── config.py          # Settings from env vars
│       ├── database.py        # SQLAlchemy engine + session
│       ├── models/
│       │   ├── user.py        # User ORM model
│       │   ├── project.py     # Project + ProjectMember models
│       │   └── task.py        # Task model
│       ├── schemas/
│       │   ├── user.py        # Pydantic user schemas
│       │   ├── project.py     # Pydantic project schemas
│       │   └── task.py        # Pydantic task + dashboard schemas
│       ├── routers/
│       │   ├── auth.py        # /auth/* endpoints
│       │   ├── projects.py    # /projects/* endpoints
│       │   ├── tasks.py       # /tasks/* endpoints
│       │   └── dashboard.py   # /dashboard/stats
│       └── utils/
│           ├── auth.py        # JWT create/verify
│           └── dependencies.py # FastAPI Depends() helpers
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── App.jsx            # Router setup
│       ├── main.jsx           # React entry
│       ├── index.css          # Global styles + Tailwind
│       ├── context/
│       │   └── AuthContext.jsx # Global auth state
│       ├── services/
│       │   └── api.js         # Axios instance + API wrappers
│       ├── components/
│       │   ├── Layout.jsx
│       │   ├── Sidebar.jsx
│       │   ├── Modal.jsx
│       │   ├── StatusBadge.jsx
│       │   ├── LoadingSpinner.jsx
│       │   └── ProtectedRoute.jsx
│       └── pages/
│           ├── Login.jsx
│           ├── Signup.jsx
│           ├── Dashboard.jsx
│           ├── Projects.jsx
│           ├── Tasks.jsx
│           └── Team.jsx
│
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

---

### 1. Clone the repo

```bash
git clone https://github.com/yourname/team-task-manager.git
cd team-task-manager
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your database credentials and secret key
```

**Edit `backend/.env`:**
```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/teamtaskdb
SECRET_KEY=your-very-long-random-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
DEBUG=True
ALLOWED_ORIGINS=http://localhost:5173
```

**Create the database:**
```bash
psql -U postgres
CREATE DATABASE teamtaskdb;
\q
```

**Run the backend:**
```bash
uvicorn main:app --reload --port 8000
```

API docs → http://localhost:8000/docs

**Seed demo data:**
```bash
curl -X POST http://localhost:8000/seed
```

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# VITE_API_URL=http://localhost:8000

# Start dev server
npm run dev
```

App → http://localhost:5173

---

## 🔑 Demo Accounts

After running `/seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | admin123 |
| Member | sam@demo.com | member123 |
| Member | taylor@demo.com | member123 |

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/signup` | ❌ | Register new user |
| POST | `/auth/login` | ❌ | Get JWT token |
| GET | `/auth/me` | ✅ | Current user profile |
| GET | `/auth/users` | ✅ | List all users |

### Projects
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/projects` | Any | List accessible projects |
| POST | `/projects` | Admin | Create project |
| GET | `/projects/{id}` | Any | Get project |
| PUT | `/projects/{id}` | Admin | Update project |
| DELETE | `/projects/{id}` | Admin | Delete project |
| POST | `/projects/{id}/members` | Admin | Add member |
| GET | `/projects/{id}/members` | Any | List members |
| DELETE | `/projects/{id}/members/{userId}` | Admin | Remove member |

### Tasks
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/tasks` | Any | List tasks (filtered by role) |
| POST | `/tasks` | Admin | Create task |
| GET | `/tasks/{id}` | Any | Get task |
| PUT | `/tasks/{id}` | Any* | Update task |
| DELETE | `/tasks/{id}` | Admin | Delete task |

> *Members can only update `status` on their assigned tasks

### Query Parameters for `/tasks`
- `search` — keyword search in title/description
- `status` — `pending` / `in_progress` / `completed`
- `priority` — `low` / `medium` / `high`
- `project_id` — filter by project

### Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/dashboard/stats` | ✅ | Stats for current user |

---

## 🚂 Railway Deployment

### Deploy Backend

1. Create a new Railway project
2. Add a **PostgreSQL** plugin — copy the `DATABASE_URL`
3. Connect your GitHub repo (set root to `/backend`)
4. Set environment variables in Railway dashboard:
   ```
   DATABASE_URL=<from Railway PostgreSQL>
   SECRET_KEY=<generate a long random string>
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=1440
   ALLOWED_ORIGINS=https://your-frontend.vercel.app
   DEBUG=False
   ```
5. Railway uses `Procfile` automatically: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Deploy Frontend (Vercel)

1. Import the `/frontend` folder to Vercel
2. Set environment variable: `VITE_API_URL=https://your-backend.railway.app`
3. Build command: `npm run build`
4. Output directory: `dist`

---

## 🔒 Role-Based Access Control

| Action | Admin | Member |
|--------|-------|--------|
| Create/edit/delete projects | ✅ | ❌ |
| Add/remove project members | ✅ | ❌ |
| Create/assign/delete tasks | ✅ | ❌ |
| Update any task field | ✅ | ❌ |
| Update task status (own tasks) | ✅ | ✅ |
| View all tasks | ✅ | ❌ |
| View assigned tasks only | — | ✅ |
| View team members | ✅ | ✅ |

---

## 🧪 Example API Requests

**Login:**
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@demo.com", "password": "admin123"}'
```

**Create Task (Admin):**
```bash
curl -X POST http://localhost:8000/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build feature X",
    "priority": "high",
    "status": "pending",
    "project_id": 1,
    "assigned_to": 2,
    "due_date": "2025-06-01"
  }'
```

**Update Status (Member):**
```bash
curl -X PUT http://localhost:8000/tasks/1 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

---

## 🤝 Contributing

Pull requests welcome. For major changes, please open an issue first.

---

## 📄 License

MIT
