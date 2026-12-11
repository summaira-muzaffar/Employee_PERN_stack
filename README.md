<div align="center">

<h1>Employee Management System (PERN Stack)</h1>

**Add, list, search, edit and delete employees, from a form to a database in four layers.**

[Live Demo](https://employeepernstack.vercel.app/) · [What it does](#what-it-does) · [Tech stack](#tech-stack) · [How it works](#how-it-works) · [How to run it](#how-to-run-it)

</div>

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE) [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?logo=postgresql&logoColor=white)](https://www.postgresql.org/) [![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)](https://expressjs.com/) [![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)](https://react.dev/) [![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)

**Live demo:** https://employeepernstack.vercel.app/

## What it does

A full-stack CRUD application for managing employee records.

- CRUD means create, read, update, and delete.
- Full-stack means it has both a backend (the server and database) and a frontend (the web page people use).
- Create, view, update, and delete employee records.
- Search employees.
- Fields tracked: name, email, age, role (Developer / Manager / Sales / Admin / Intern), and salary.
- RESTful API backend with a React + Tailwind CSS frontend.
- A RESTful API is a set of web addresses the frontend calls to read and change data.

## Tech stack

### Backend

- Node.js + Express 5
- Prisma ORM (PostgreSQL)
- An ORM is a tool that lets code talk to the database without writing raw SQL.
- dotenv, cors, body-parser

### Frontend

- React 19 + Vite
- Tailwind CSS
- TanStack Query
- React Hot Toast, React Icons

### Infrastructure

- Docker + Docker Compose (multi-stage builds, healthchecks)
- Docker runs each part of the app in its own container, a small isolated box.
- Nginx (serves the frontend build, reverse-proxies `/api/` to the backend)
- Nginx is a web server that sits in front of the app and routes requests.

## How it works

![Architecture](architecture.svg)

- You enter an employee in the web form in frontend/, with name, email, age, role and salary.
- React sends the details to the Express API at /api/employee.
- The API checks the data, then Prisma saves it in PostgreSQL, in the employee_details table.
- You can list all employees, search by name or role, edit a record, or delete it.
- Nginx serves the frontend and passes API calls to the backend.
- Docker Compose starts the frontend, backend and database together.

## How to run it

### Prerequisites

Choose one setup path:

- **Docker**: Docker + Docker Compose. No local Node.js or Postgres needed.
- **Manual**: Node.js (v18+ recommended), PostgreSQL installed and running, npm.

### 1. Clone the repository

```bash
git clone https://github.com/summaira-muzaffar/Employee_PERN_stack.git
cd employee-pern-stack
```

### Option A: Run with Docker (recommended)

Copy the example env file and fill in your own values:

```bash
cp .env.example .env
```

```text
POSTGRES_USER=your_postgres_username
POSTGRES_PASSWORD=<redacted>
POSTGRES_DB=your_database_name
```

Build and start all three services (postgres, backend, frontend):

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API: proxied through the frontend at `http://localhost:5173/api/employee` (not exposed on its own host port)
- Postgres migrations run automatically on backend startup via `entrypoint.sh`
- A migration is a script that creates or changes the database tables.

To stop everything:

```bash
docker compose down
```

Add `-v` to also wipe the Postgres data volume (`docker compose down -v`).

### Option B: Run manually (without Docker)

#### Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` with:

```text
PG_USER=your_postgres_username
PG_HOST=localhost
PG_DATABASE=your_database_name
PG_PORT=5432
PG_PASSWORD=<redacted>
DATABASE_URL=<redacted>
```

Run database migrations:

```bash
npx prisma migrate dev
```

Start the backend server:

```bash
npm run server   # runs with nodemon (auto-restart on changes)
# or
npm start        # runs with node
```

The API will be available at `http://localhost:4000`.

#### Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

## Results

The original README gives no measured results or test numbers, only the setup and API. No results are invented here.

## API endpoints

Base URL: `/api/employee`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Get all employees |
| GET | `/search?q=` | Search employees |
| GET | `/:id` | Get a single employee |
| POST | `/` | Create a new employee |
| PUT | `/:id` | Update an employee |
| DELETE | `/:id` | Delete an employee |

## Database schema

`employee_details` table:

| Field | Type |
|---|---|
| `id` | Auto-incrementing primary key |
| `name` | String (max 50 chars) |
| `email` | Unique string (max 50 chars) |
| `age` | Small integer |
| `role` | Enum: `Developer`, `Manager`, `Sales`, `Admin`, `Intern` |
| `salary` | Decimal(8,2) |

## Project structure

```text
employee-pern-stack/
├── backend/
│   ├── controllers/       # Request handlers
│   ├── models/            # Data models
│   ├── routes/            # API route definitions
│   ├── services/          # Business logic / DB queries
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── utils/
│   │   └── prismaClient.js # DB connection helper
│   ├── Dockerfile           # Multi-stage build (deps, build, production)
│   ├── entrypoint.sh        # Runs Prisma migrations, then starts the server
│   └── server.js           # App entry point
├── frontend/
│   ├── src/
│   │   ├── Components/
│   │   ├── App.jsx
│   │   └── main.jsx         # App entry point
│   ├── Dockerfile           # Builds static assets, serves via Nginx
│   ├── nginx.conf           # Reverse proxy config for /api/
│   └── vite.config.js
├── docker-compose.yml       # Production-style container orchestration
├── docker-compose.dev.yml   # Dev-oriented compose overrides
└── .env.example             # Template for Docker environment variables
```

## License

ISC
