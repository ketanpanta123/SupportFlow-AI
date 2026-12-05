# SupportFlow AI

**AI-powered customer support and ticket management platform.**

SupportFlow AI is a multi-tenant customer support platform that helps organizations manage customer queries, track support tickets, collaborate with support agents, and use AI to assist with ticket analysis and response drafting.

## Features

- **Multi-tenant workspaces:** Organizations can manage their own support operations.
- **Role-based access control:** Separate permissions for admins, agents, and customers.
- **Ticket management:** Create, assign, prioritize, track, and resolve support tickets.
- **AI-powered analysis:** Analyze ticket categories, priorities, sentiment, and summaries.
- **AI response suggestions:** Generate suggested actions and draft replies for human review.
- **Comments and internal notes:** Support public conversations and private team discussions.
- **Ticket history:** Track ticket status changes and assignment activity.
- **Team management:** Manage organization members and agent assignments.
- **Dashboard and analytics:** Monitor support activity and ticket performance.

## Tech Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- Alembic
- Pydantic Settings
- JWT Authentication
- Argon2 Password Hashing
- Google Gemini API

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router
- Axios
- Recharts
- Lucide React
- Sonner

## Project Structure

```text
SupportFlow/
├── app/
│   ├── api/
│   ├── core/
│   ├── database/
│   ├── models/
│   ├── repositories/
│   ├── schemas/
│   └── services/
├── frontend/
├── migrations/
├── tests/
├── alembic.ini
├── pytest.ini
├── requirements.txt
└── README.md
```

## Getting Started

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL
- Google Gemini API key

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd SupportFlow
```

### 2. Backend Setup

Create and activate a virtual environment.

**Windows PowerShell:**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
python -m pip install -r requirements.txt
```

### 3. Configure Backend Environment Variables

Create a `.env` file in the project root:

```env
APP_NAME=SupportFlow AI
ENVIRONMENT=development

DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/supportflow_db

JWT_SECRET_KEY=your_secure_secret_key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Replace the placeholder values with your PostgreSQL credentials, a secure JWT secret, and your Gemini API key.

**Never commit `.env` files or expose API keys and secrets.**

### 4. Database Migrations

Apply the existing database migrations:

```powershell
alembic upgrade head
```

### 5. Run the Backend

```powershell
uvicorn app.main:app --reload
```

Backend API:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 6. Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env` if you want to configure the API URL explicitly:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

The frontend also has this URL as its default, so this file is optional for local development.

Start the frontend:

```powershell
npm run dev
```

The development server will be available at the URL displayed by Vite, usually:

`http://localhost:5173`

### 7. Production Build

From the frontend directory:

```powershell
npm run build
```

## AI-Assisted Support

SupportFlow uses Google Gemini to assist with ticket analysis and response drafting.

AI-generated suggestions are intended for human review. Support agents remain responsible for reviewing and sending customer responses.

## Security

- JWT-based authentication
- Argon2 password hashing
- Organization-level data isolation
- Role-based authorization
- Environment-based secret management
- Customer-specific ticket access
- Restricted access to internal notes


