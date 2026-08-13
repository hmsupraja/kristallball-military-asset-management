# Kristallball — Military Asset Management System

A full-stack reference implementation based on the provided assessment requirements.

## Stack

- Frontend: React, Vite, Tailwind CSS, Axios, Lucide React, Recharts
- Backend: Node.js, Express, JWT, bcrypt
- Database: PostgreSQL + Prisma
- Security: JWT authentication, RBAC, base-level access control
- Transactions: Prisma interactive transactions for stock-changing operations

## Project Structure

- `backend/` — REST API, Prisma schema, authentication, RBAC, business logic and audit logging
- `frontend/` — React dashboard and management screens

## Local Setup

### 1. PostgreSQL

Create a PostgreSQL database named `military_assets`.

### 2. Backend

```bash
cd backend
npm install
copy .env.example .env
```

Linux/macOS:

```bash
cp .env.example .env
```

Update `DATABASE_URL` and `JWT_SECRET` in `.env`.

Then:

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

API: `http://localhost:5000`

### 3. Frontend

Open another terminal:

```bash
cd frontend
npm install
copy .env.example .env
```

Linux/macOS:

```bash
cp .env.example .env
```

Then:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

## Demo Accounts

| Role | Username | Password | Base |
|---|---|---|---|
| Admin | admin_user | AdminPass123! | All bases |
| Base Commander | commander_alpha | CommandPass123! | Fort Alpha |
| Logistics Officer | logistics_officer | LogisticsPass123! | Fort Alpha |

Change demo passwords and JWT secrets before deployment.

## Core Formula

`Net Movement = Purchases + Transfers In - Transfers Out`

`Closing Balance = Opening Balance + Net Movement - Assigned - Expended`

## Security Model

- JWT contains user ID, role and assigned base ID.
- Admin has global access.
- Base Commander is limited to their assigned base.
- Logistics Officer can manage purchases/transfers but cannot access assignment/expenditure screens.
- Purchase, transfer, assignment and expenditure mutations create audit records.
- Transfers update source and destination stock inside one database transaction.

## Important Production Hardening

Before production deployment, add:
- refresh-token/session strategy
- rate limiting
- strict request validation with a schema library
- CSRF strategy if cookie auth is introduced
- password reset/rotation
- centralized structured logging
- pagination on history endpoints
- stronger database constraints
- automated tests
- HTTPS-only deployment
- secrets stored in the hosting platform


## Reference Alignment

This implementation follows the supplied Kristallball Reference Material:
- Node.js + Express.js
- React + Vite + Tailwind CSS
- PostgreSQL
- JWT + Bcrypt
- Admin, Base Commander and Logistics Officer roles
- Bases, Users, EquipmentTypes, Assets, Purchases, Transfers, Assignments, Expenditures and AuditLogs
- Opening / Net Movement / Closing inventory calculation
- Atomic cross-base transfers
- Central audit logging
- Dashboard Net Movement breakdown
- Sample credentials exactly as provided in the reference
