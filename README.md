# 🚀 DevOps & AWS Learning App

A lightweight, full-stack web application to help you learn DevOps and AWS concepts through structured modules with progress tracking.

---

## 📸 Features

- **Authentication** — Register, login, logout with JWT
- **Dashboard** — Stats overview: total topics, DevOps/AWS split, completion rate, progress bar
- **Learning Modules** — 12 curated modules across DevOps & AWS with resource links
- **Progress Tracking** — Mark modules as completed / pending; persisted per user
- **Profile** — View your account info and completed modules list
- **Filters** — Filter by category (DevOps / AWS) and status (Completed / Pending)

---

## 🗂️ Folder Structure

```
devops-aws-learning-app/
├── backend/
│   └── app/
│       ├── models/
│       │   └── models.py        # SQLAlchemy ORM models
│       ├── routes/
│       │   ├── auth.py          # /register, /login, /profile
│       │   ├── modules.py       # /modules, /modules/{id}
│       │   └── progress.py      # /progress, /progress/dashboard
│       ├── schemas/
│       │   └── schemas.py       # Pydantic request/response schemas
│       ├── auth.py              # JWT helpers, password hashing
│       ├── database.py          # SQLAlchemy engine + session
│       ├── main.py              # FastAPI app entry point
│       └── seed.py              # Sample module data
├── frontend/
│   └── src/
│       ├── components/
│       │   └── Layout.jsx       # Sidebar + shell
│       ├── context/
│       │   └── AuthContext.jsx  # Global auth state
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Modules.jsx
│       │   └── Profile.jsx
│       ├── services/
│       │   └── api.js           # Axios API client
│       ├── App.jsx              # Routes
│       ├── main.jsx             # React entry point
│       └── index.css            # Tailwind + custom styles
├── requirements.txt
└── README.md
```

---

## ⚙️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Axios |
| Backend    | FastAPI, Uvicorn                    |
| Auth       | JWT (python-jose), bcrypt           |
| ORM        | SQLAlchemy 2                        |
| Database   | SQLite (local file)                 |
| Validation | Pydantic v2                         |

---

## 🛠️ Installation & Setup

### Prerequisites

- **Python 3.9+** — https://python.org/downloads
- **Node.js 18+** — https://nodejs.org

---

### 1. Clone / Download the project

```bash
# If using git:
git clone <repo-url>
cd devops-aws-learning-app

# Or just unzip and cd into the folder
```

---

### 2. Backend Setup

```bash
# Install Python dependencies
pip install -r requirements.txt

# Start the backend server
cd backend
uvicorn app.main:app --reload
```

The API will start at **http://localhost:8000**

- Interactive API docs: http://localhost:8000/docs
- On first run, the database (`devops_learning.db`) is auto-created and seeded with 12 modules.

---

### 3. Frontend Setup

Open a **new terminal**:

```bash
cd frontend

# Install Node dependencies
npm install

# Start the dev server
npm run dev
```

The app will open at **http://localhost:5173**

---

# 🔐 Admin Credentials

Use the following credentials to log in as an admin:
```
Email: admin@admin.com
Password: admin
```

⚠️ **Note:** This is for development/testing purposes only. 
Change these credentials in production.

---

## 🚀 Open the App

Navigate to: **http://localhost:5173**

1. Click **"Create one"** to register a new account
2. You'll be redirected to the Dashboard
3. Click **Modules** in the sidebar to browse and mark topics
4. Click the circle ✓ button on any module to mark it complete
5. Return to **Dashboard** to see your updated progress

---

## 📡 API Endpoints

### Auth
| Method | Endpoint     | Description              | Auth Required |
|--------|--------------|--------------------------|---------------|
| POST   | `/register`  | Create a new account     | No            |
| POST   | `/login`     | Login & receive JWT      | No            |
| GET    | `/profile`   | Get current user info    | Yes           |

### Modules
| Method | Endpoint         | Description              | Auth Required |
|--------|------------------|--------------------------|---------------|
| GET    | `/modules`       | List all modules         | Yes           |
| GET    | `/modules/{id}`  | Get a single module      | Yes           |

### Progress
| Method | Endpoint               | Description                  | Auth Required |
|--------|------------------------|------------------------------|---------------|
| POST   | `/progress`            | Mark module complete/pending | Yes           |
| GET    | `/progress/dashboard`  | Get dashboard stats          | Yes           |
| GET    | `/progress/{user_id}`  | Get user progress list       | Yes           |

---

## 🗄️ Database Tables

### users
| Column     | Type     | Notes          |
|------------|----------|----------------|
| id         | Integer  | Primary key    |
| name       | String   | Full name      |
| email      | String   | Unique         |
| password   | String   | bcrypt hashed  |
| created_at | DateTime | Auto-set       |

### modules
| Column        | Type    | Notes                        |
|---------------|---------|------------------------------|
| id            | Integer | Primary key                  |
| title         | String  | Module name                  |
| category      | String  | DevOps or AWS                |
| difficulty    | String  | Beginner or Intermediate     |
| description   | String  | Learning description         |
| resource_link | String  | External learning URL        |

### progress
| Column     | Type    | Notes                     |
|------------|---------|---------------------------|
| id         | Integer | Primary key               |
| user_id    | Integer | FK → users                |
| module_id  | Integer | FK → modules              |
| status     | String  | "pending" or "completed"  |
| updated_at | DateTime| Auto-updated              |

---

## 📚 Sample Modules Included

| Title                    | Category | Difficulty   |
|--------------------------|----------|--------------|
| Linux Basics             | DevOps   | Beginner     |
| Git and GitHub           | DevOps   | Beginner     |
| Docker Introduction      | DevOps   | Beginner     |
| CI/CD Basics             | DevOps   | Intermediate |
| Infrastructure as Code   | DevOps   | Intermediate |
| Kubernetes Fundamentals  | DevOps   | Intermediate |
| AWS EC2                  | AWS      | Beginner     |
| AWS S3                   | AWS      | Beginner     |
| AWS IAM                  | AWS      | Beginner     |
| AWS VPC                  | AWS      | Intermediate |
| AWS RDS                  | AWS      | Intermediate |
| AWS Lambda               | AWS      | Intermediate |

---

## 🔐 Security Notes

- Passwords are hashed with **bcrypt** — never stored in plain text
- JWT tokens expire after **24 hours**
- CORS is restricted to `localhost:5173` only
- The secret key is set in `backend/app/auth.py` — change it for any non-local use

---

## 🐛 Troubleshooting

**Port already in use?**
```bash
# Backend on different port:
uvicorn app.main:app --reload --port 8001
# Then update frontend/src/services/api.js baseURL to match
```

**Module not found errors (Python)?**
```bash
# Make sure you run uvicorn from the backend/ directory
cd backend
uvicorn app.main:app --reload
```

**npm install fails?**
```bash
# Make sure you're in the frontend/ directory
cd frontend
npm install
```

**Database reset?**
```bash
# Delete the SQLite file to start fresh
rm backend/devops_learning.db
# Restart the backend — it will re-seed
```
