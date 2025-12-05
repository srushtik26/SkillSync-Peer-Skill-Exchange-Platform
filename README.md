# SkillSync – Peer Skill Exchange Platform

Full-stack MERN app where people swap skills they can teach for skills they want to learn.

## Tech
- Frontend: Vite + React + Tailwind + React Router + Context API + Axios
- Backend: Node + Express + MongoDB (Mongoose) + JWT + bcrypt + multer + express-validator
- Deployment targets: Render (API) + Vercel (web)

## Quickstart
1) Backend
```
cd backend
npm install
cp .env.example .env   # add secrets
npm run dev            # nodemon on 5000
```
Seed skills:
```
npm run seed
```

2) Frontend
```
cd frontend
npm install
npm run dev            # Vite on 5173
```

## Env
- Backend: `PORT=5000`, `MONGO_URI=...`, `JWT_SECRET=...`, `CLIENT_ORIGIN=http://localhost:5173`
- Frontend: `VITE_API_URL=http://localhost:5000/api`

## Features
- Auth: register/login, hashed passwords, JWT, protected routes, current user.
- Profile: bio, city, availability, profile photo upload, skills offered/wanted.
- Skills: CRUD create, list; default skills via seed script.
- Matching: find partner where your offer matches their want and vice versa; stores matches for both users.
- Frontend UX: landing hero, auth pages, dashboard, profile editor, matching flow with loader, dummy chat modal, light/dark toggle, protected routes, reusable Axios client.
- Demo CTA: “Try demo account” button (prefills demo creds on login).

## Deployment
- Render: build `npm install`, start `node src/index.js`, envs above.
- Vercel: build `npm run build`, env `VITE_API_URL=https://your-backend-url.onrender.com/api`.

## Structure
- `backend/src` – config, controllers, middleware, models, routes, db seed.
- `frontend/src` – api client, context, pages, components, layouts, styles.

## Notes
- Uploads are stored locally under `backend/uploads` and served at `/uploads/...`.
- Add real-time chat or additional validations as desired.

