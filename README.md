# JLR Fleetlink — Rent A Vehicle

Express.js API + Next.js (shadcn-style UI) + Neon PostgreSQL.

## Easiest way (Windows)

1. Double-click **`START-ALL.bat`** in the Capstone folder  
2. Wait ~10 seconds (two black windows stay open — do not close them)  
3. Open browser → **http://localhost:3000**

Or run separately:
- **`START-BACKEND.bat`** — API (required for login/data)
- **`START-WEBSITE.bat`** — the website you see in browser

## Manual way (Terminal)

**Important:** `npm run dev` must run inside `backend` OR `frontend` folder — not the main Capstone folder.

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

Open **http://localhost:3000** in Chrome or Edge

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
