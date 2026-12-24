# MillTrack — Textile Mill Design & Stage Management

Mobile- and laptop-friendly web application to track textile designs (Top & Dupatta meters) across all 6 mill processing stages:

**Received → Gray → White → Coating → Printing → Folding → Delivery**

## Project Structure

- `backend/` — Express + TypeScript + Prisma + PostgreSQL (hosted on **Render**)
- `frontend/` — React + Vite + TypeScript + Tailwind CSS (hosted on **Vercel**)
- `render.yaml` — Render Blueprint for the API web service & PostgreSQL database

---

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env
# Update DATABASE_URL in .env to point to your PostgreSQL instance
npm install
npm run prisma:push
npm run dev
```
The API will run at `http://localhost:4000`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:4000/api
npm install
npm run dev
```
The app will run at `http://localhost:5173`.

---

## Deployment

### Backend on Render
1. Push this repository to GitHub.
2. In Render, click **New + → Blueprint** and select this repository (`render.yaml` configures both `textile-mill-api` and `textile-mill-db`).
3. After deploying your frontend on Vercel, set `FRONTEND_URL` in Render's environment variables to your Vercel URL (e.g., `https://your-app.vercel.app`).

### Frontend on Vercel
1. In Vercel, import the same GitHub repository.
2. Set the **Root Directory** to `frontend`.
3. Add environment variable `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`.
4. Deploy!
