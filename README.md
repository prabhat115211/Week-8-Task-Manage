# Task Manager (React + Express + MongoDB, JWT auth)

```
task-manager/
├── backend/    Express API, Mongoose models, JWT middleware
└── frontend/   React (Vite) client
```

## 1. Database initialisation (MongoDB)

**Option A – Local MongoDB**
1. Install MongoDB Community Server and start it (`mongod`, or the MongoDB service).
2. No manual schema is needed. Mongoose creates the database `task_manager_db` and the `users` and `tasks` collections on first write.

**Option B – MongoDB Atlas**
1. Create a free cluster, add a database user, and allow your IP under *Network Access*.
2. Copy the connection string and use it as `MONGO_URI` (add the database name, e.g. `.../task_manager_db`).

## 2. Environment variables

```bash
cd backend
cp .env.example .env      # Windows: copy .env.example .env
```

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | API port | `5001` |
| `MONGO_URI` | Database connection string | `mongodb://127.0.0.1:27017/task_manager_db` |
| `JWT_SECRET` | Key used to sign and verify tokens (required; the server refuses to start without it) | a long random string |
| `JWT_EXPIRES_IN` | Token lifetime | `1h` |
| `CLIENT_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 3. Run the stack

```bash
# terminal 1
cd backend && npm install && npm run dev

# terminal 2
cd frontend && npm install && npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to `http://localhost:5001`.

## 4. Connection proof

A successful boot prints:

```
MongoDB connected: 127.0.0.1/task_manager_db
API running on http://localhost:5001
```

Check `GET http://localhost:5001/api/health` returns `{"status":"ok"}`, then sign up in the UI and confirm the new documents in MongoDB Compass (`task_manager_db` → `users`, `tasks`). Take screenshots of the terminal output and Compass for your report.

## 5. API summary

| Method | Endpoint | Auth | Notes |
|---|---|---|---|
| POST | `/api/auth/signup` | – | returns `{ token, user }` |
| POST | `/api/auth/login` | – | returns `{ token, user }` |
| GET | `/api/auth/me` | Bearer | current user |
| POST / GET | `/api/tasks` | Bearer | GET supports `?completed=true\|false` |
| GET / PUT / PATCH / DELETE | `/api/tasks/:id` | Bearer | tasks are scoped to the logged-in user |

Requests in `backend/api.http` can be run with the VS Code REST Client extension.

## 6. Security notes
- Passwords are hashed with bcrypt and never returned by the API.
- The JWT lives in React memory only (not localStorage), so a page refresh requires logging in again.
- Every task query filters by the authenticated user's id, so users cannot read or change each other's tasks.
