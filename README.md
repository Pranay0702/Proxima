# Proxima

A LinkedIn-style professional network: posts, likes, comments, connections, notifications and member search.

- `backend/`: Express 5, MongoDB (Mongoose), JWT login
- `frontend/`: React 19, Vite, Tailwind CSS 4

## Start the project

You need Node.js 20.19 or newer, and two terminals.

### 1. Backend

```bash
cd backend
npm install
cp -n .env.example .env   # first time only, then set JWT_SECRET
npm run dev:local
```

`dev:local` starts its own MongoDB and keeps the data in `backend/.data`. The first run downloads MongoDB.
Restart it after changing backend code.

To use your own MongoDB instead, such as Atlas, set `MONGO_URI` in `backend/.env` and run `npm run dev`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and create an account.

### 3. Demo data (optional)

With the backend running, open a third terminal:

```bash
cd backend
npm run seed:local
```

This adds sample members, posts and connections to the database, and a **Try demo** button appears on the site.
Run it again at any time to reset the demo. Accounts people registered are not changed.
If you use your own MongoDB, run `npm run seed` instead.

## Settings

| File | Variable | Purpose |
| --- | --- | --- |
| `backend/.env` | `JWT_SECRET` | Signs login tokens (required) |
| `backend/.env` | `MONGO_URI` | Database address (required for `npm run dev`) |
| `backend/.env` | `PORT` | Backend port, default 3000 |
| `backend/.env` | `CLIENT_URL` | Frontend address allowed to call the backend |
| `backend/.env` | `SERVER_URL` | Public backend address, used in image links |
| `backend/.env` | `CLOUDINARY_URL` | Stores uploaded photos on Cloudinary instead of `backend/uploads` |
| `frontend/.env` | `VITE_API_URL` | API address, default `http://localhost:3000/api` |

## Put it online

1. **MongoDB Atlas:** create a free cluster and a database user, allow access from anywhere (`0.0.0.0/0`), and copy the connection string. Add `/proxima` before the `?` so the data has its own database.
2. **Cloudinary:** create an account and copy the `CLOUDINARY_URL` value (API Keys page).
3. **Render:** choose New > Blueprint and pick this repository. `render.yaml` sets everything up and asks for `MONGO_URI`, `CLOUDINARY_URL` and `CLIENT_URL`.
4. **Vercel:** import this repository with Root Directory `frontend`, and set `VITE_API_URL` to the Render address followed by `/api`.
5. Set `CLIENT_URL` on Render to the Vercel address.
6. **Demo data:** put the Atlas address in `MONGO_URI` in your own `backend/.env` and run `npm run seed` in `backend`.

## Checks

In `frontend/`: `npm run typecheck` and `npm run build`.
