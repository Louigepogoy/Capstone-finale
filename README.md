# JLR Fleetlink — Rent A Vehicle

Express.js API + Next.js (shadcn-style UI) + Neon PostgreSQL.

## Quick start

**Terminal 1 — Backend**
```bash
cd backend
npm install
npm run db:init
npm run dev
```

**Terminal 2 — Frontend**
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**

## Default admin
- Email: `admin@jlrfleetlink.com`
- Password: `admin123`

## Roles
| Role | What they do |
|------|----------------|
| Customer | Browse & book vehicles |
| Owner | List vehicles, manage bookings |
| Admin | Approve vehicles, view stats, manage users |

## If something fails
```bash
cd backend
npm run check-env
```
Make sure `backend/.env` has your real Neon `DATABASE_URL` (not the example placeholder).
