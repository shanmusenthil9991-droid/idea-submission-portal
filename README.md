# IDEA SUBMISSION – FULL STACK SOFTWARE DEVELOPMENT COMMUNITY

A complete MERN Stack student idea submission event portal with separate **Admin Portal** and **Participant Portal**, server-authoritative timers, common OTP management, MongoDB persistence, and Excel/CSV reporting.

## Tech Stack
- **Frontend:** React.js (Vite), JavaScript, CSS, React Router, Axios
- **Backend:** Node.js, Express.js, REST API, JWT + HTTP-only Cookies, bcryptjs, ExcelJS
- **Database:** MongoDB / MongoDB Atlas, Mongoose

---

## Local Development

### 1. Environment Variables
Copy `.env.example` to `server/.env` and update values if needed:
```bash
cp .env.example server/.env
```

### 2. Backend Setup & Seeding
```bash
cd server
npm install
npm run seed
npm start
```
The backend runs on `http://localhost:5000` and automatically seeds:
- Initial admin account (`ADMIN_USERNAME` / `ADMIN_PASSWORD`, hashed with bcrypt)
- 27 authorized participant emails
- 30 Problem Statements across 6 categories
- Default event record

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## Permanent Cloud Deployment (MongoDB Atlas + Render + Vercel)

### Step 1: Push Project to GitHub
Initialize Git inside `idea-submission-portal/` (note `.gitignore` excludes `server/.env` and `node_modules/`):
```bash
cd idea-submission-portal
git init
git add .
git commit -m "Initial commit: Idea Submission Portal"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Step 2: Set Up MongoDB Atlas (24/7 Cloud Database)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with a strong password (Database Access).
3. In **Network Access**, add `0.0.0.0/0` so Render's dynamic IPs can connect.
4. Copy your connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/idea_submission_portal?retryWrites=true&w=majority`).

### Step 3: Deploy Backend on Render
1. Go to [Render](https://render.com) → **New +** → **Web Service** and connect your GitHub repository (or use `render.yaml` via Blueprint).
2. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add the following **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<your MongoDB Atlas connection string>`
   - `JWT_SECRET` = `<long random secret string>`
   - `OTP_ENCRYPTION_SECRET` = `<32+ char random secret string>`
   - `ADMIN_USERNAME` = `shanmugayini`
   - `ADMIN_PASSWORD` = `<your secure admin password>`
   - `CLIENT_URL` = `https://<your-vercel-app>.vercel.app` *(update after Step 4)*
4. Deploy. On first boot, `server.js` automatically seeds the admin account, 27 authorized emails, 30 problem statements, and default event into MongoDB Atlas.
5. Copy your Render URL (e.g., `https://fsdc-idea-portal-api.onrender.com`).

### Step 4: Deploy Frontend on Vercel
1. Go to [Vercel](https://vercel.com) → **Add New Project** → import your GitHub repository.
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variable** in Vercel:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. Deploy and copy your Vercel URL (e.g., `https://fsdc-idea-portal.vercel.app`).
5. Go back to **Render → Environment** and set `CLIENT_URL` to your exact Vercel URL (`https://fsdc-idea-portal.vercel.app`), then redeploy/restart Render so CORS and cross-origin `SameSite=None; Secure` cookies work seamlessly.
