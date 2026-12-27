<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-dark.svg">
    <img src="docs/images/logo-light.svg" alt="Proxima" width="260">
  </picture>
</p>

<p align="center">
  A professional network built with the MERN stack: share posts, build connections, chat in real time and find jobs.
</p>

<p align="center">
  <a href="#start-the-project">Start the project</a> ·
  <a href="docs/architecture.md">Architecture</a> ·
  <a href="docs/api.md">API</a> ·
  <a href="docs/deployment.md">Put it online</a>
</p>

![The home feed in dark mode](docs/images/home-dark.png)

## What it does

- **Posts:** text and photos, edit, delete, like and comment, with more posts loading as you scroll
- **Connections:** send, accept, ignore and withdraw requests
- **Live chat:** messages arrive instantly, with typing, seen and online status
- **Live notifications:** likes, comments, requests and job applications appear without a refresh
- **Jobs board:** search and filter jobs, apply with a note, post jobs and review applicants
- **Profiles:** photo, cover, skills, experience and education, visible to other members
- **Light and dark mode**, and a layout that works on phones
- **Demo mode:** one click signs a visitor in to a ready-made account

| Chat | Jobs in light mode |
| --- | --- |
| ![A conversation with typing and seen status](docs/images/chat-dark.png) | ![The jobs board](docs/images/jobs-light.png) |

## Built with

| Part | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Backend | Node.js, Express 5, Socket.IO |
| Database | MongoDB with Mongoose |
| Login | JSON Web Tokens, passwords hashed with bcrypt |

## How it fits together

```mermaid
flowchart LR
    User([Browser]) --> React[React app]
    React -- "HTTP: load and save data" --> API[Express API]
    React <-- "WebSocket: messages, notifications" --> Socket[Socket.IO]
    API -- "tells it what changed" --> Socket
    API --> DB[(MongoDB)]
    Socket -- "checks who is connected" --> DB
    API --> Files[Uploaded photos]
```

Every change goes through the API, which checks it and saves it. Socket.IO then tells the people it concerns.
The [architecture guide](docs/architecture.md) covers the data model, login and live chat, with a diagram for each.

## Start the project

You need [Node.js](https://nodejs.org) 20.19 or newer. You do not need to install MongoDB.

**1. Backend**

```bash
cd backend
npm install
cp -n .env.example .env   # first time only, then set JWT_SECRET
npm run dev:local
```

This starts its own database and keeps the data in `backend/.data`. The first run downloads MongoDB.
Restart it after changing backend code.

**2. Frontend**, in a second terminal

```bash
cd frontend
npm install
npm run dev
```

**3. Demo data**, in a third terminal (optional)

```bash
cd backend
npm run seed:local
```

Open http://localhost:5173. Create an account, or press **Try demo** if you added the demo data.
Running the seed command again resets the demo. Accounts people registered are not changed.

### Use your own MongoDB

Set `MONGO_URI` in `backend/.env`, then use `npm run dev` instead of `dev:local`, and `npm run seed` instead of `seed:local`.

## Settings

| File | Variable | Purpose |
| --- | --- | --- |
| `backend/.env` | `JWT_SECRET` | Signs login tokens (required) |
| `backend/.env` | `MONGO_URI` | Database address (required for `npm run dev`) |
| `backend/.env` | `PORT` | Backend port, default 3000 |
| `backend/.env` | `CLIENT_URL` | Frontend address allowed to call the backend |
| `backend/.env` | `SERVER_URL` | Public backend address, used in links to uploaded photos |
| `backend/.env` | `CLOUDINARY_URL` | Stores photos on Cloudinary instead of `backend/uploads` |
| `frontend/.env` | `VITE_API_URL` | API address, default `http://localhost:3000/api` |

## Project layout

```
backend/
  controller/   what each request does
  model/        what is stored in MongoDB
  routes/       which address leads to which controller
  middleware/   login check and photo uploads
  realtime.js   live connections (Socket.IO)
  scripts/      local database and demo data
frontend/src/
  pages/        one folder per page
  shared/       components, API calls, live events and layout
docs/           guides, diagrams and images
```

## Checks

In `frontend/`: `npm run typecheck` and `npm run build`.
