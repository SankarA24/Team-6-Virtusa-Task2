# Task Management Portal (Vue 3 + Node.js + MongoDB)

An interactive task management portal with **role-based access control (RBAC)**.

| Layer    | Stack                                                    |
|----------|----------------------------------------------------------|
| Frontend | Vue 3 (Composition API, `<script setup>`), Pinia, Vue Router (guards), Axios, Vite |
| Backend  | Node.js, Express, JWT authentication middleware, MongoDB + Mongoose |

## Prerequisites

- Node.js 18 or newer
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a free MongoDB Atlas connection string

## How to run in VS Code

Open the `task-portal` folder in VS Code, then open **two terminals** (Terminal → New Terminal).

### Terminal 1: backend

```bash
cd backend
npm install
npm run seed      # creates demo users + tasks (optional but recommended)
npm run dev       # starts API on http://localhost:5000
```

`backend/.env` is already included. Change `MONGO_URI` if you use Atlas, and change `JWT_SECRET` to your own random string.

### Terminal 2: frontend

```bash
cd frontend
npm install
npm run dev       # opens on http://localhost:5173
```

Vite proxies every `/api/...` request to `http://localhost:5000`, so no extra CORS setup is needed.

### Demo accounts (after `npm run seed`)

| Role    | Email                | Password    |
|---------|----------------------|-------------|
| Admin   | admin@example.com    | Admin@123   |
| Manager | manager@example.com  | Manager@123 |
| User    | user@example.com     | User@123    |

## Role permissions

| Action                              | Admin | Manager            | User              |
|-------------------------------------|:-----:|:------------------:|:-----------------:|
| View tasks                          | all   | all                | only assigned     |
| Create task / assign to someone     | ✅    | ✅                 | ❌                |
| Edit or delete a task               | any   | only ones they created | ❌            |
| Change status of a task             | any   | own + assigned to them | assigned to them |
| List users                          | ✅    | ✅ (for assigning) | ❌                |
| Change user roles / delete users    | ✅    | ❌                 | ❌                |
| Open `/users` page                  | ✅    | ❌ (403 page)      | ❌ (403 page)     |

Rules are enforced **twice**: in the UI (router guard, hidden buttons) and on the server (`protect` + `authorize` middleware and ownership checks in the controllers). The server is the real security layer.

## Project structure

```
task-portal/
├── README.md
├── .gitignore
├── backend/
│   ├── package.json
│   ├── .env / .env.example
│   ├── server.js                  # Express app entry point
│   ├── seed.js                    # demo data
│   ├── config/db.js               # Mongoose connection
│   ├── models/
│   │   ├── User.js                # name, email, hashed password, role
│   │   └── Task.js                # title, status, priority, dueDate, assignedTo, createdBy
│   ├── middleware/
│   │   ├── auth.js                # protect (JWT) + authorize(...roles)
│   │   └── errorHandler.js        # notFound + central error handler
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   └── userController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   └── userRoutes.js
│   └── utils/
│       ├── asyncHandler.js
│       └── generateToken.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.js
        ├── App.vue
        ├── assets/main.css
        ├── api/axios.js           # Axios instance + token/401 interceptors
        ├── router/index.js        # routes + navigation guards
        ├── stores/
        │   ├── auth.js            # Pinia: token, user, role getters
        │   ├── tasks.js           # Pinia: tasks + stats
        │   └── users.js           # Pinia: users (admin)
        ├── composables/useToast.js
        ├── utils/format.js
        ├── components/
        │   ├── NavBar.vue
        │   ├── AppBadge.vue
        │   ├── TaskForm.vue
        │   └── ToastHost.vue
        └── views/
            ├── LoginView.vue
            ├── RegisterView.vue
            ├── DashboardView.vue
            ├── TasksView.vue
            ├── UsersView.vue
            ├── ForbiddenView.vue
            └── NotFoundView.vue
```

## API reference

Base URL: `http://localhost:5000/api`. Protected routes need `Authorization: Bearer <token>`.

| Method | Endpoint              | Access            | Description                    |
|--------|-----------------------|-------------------|--------------------------------|
| POST   | /auth/register        | public            | Create account (role = user)   |
| POST   | /auth/login           | public            | Login, returns JWT             |
| GET    | /auth/me              | logged in         | Current user                   |
| GET    | /tasks                | logged in         | List tasks (`?status=&priority=`) |
| GET    | /tasks/stats          | logged in         | Counts for dashboard           |
| GET    | /tasks/:id            | logged in         | One task                       |
| POST   | /tasks                | admin, manager    | Create task                    |
| PUT    | /tasks/:id            | admin, creator, assignee (status only) | Update task |
| DELETE | /tasks/:id            | admin, creator    | Delete task                    |
| GET    | /users                | admin, manager    | List users                     |
| PUT    | /users/:id/role       | admin             | Change role                    |
| DELETE | /users/:id            | admin             | Delete user                    |

## Where each syllabus topic is used

**Vue 3**
- *Composition API*: every component uses `<script setup>` with `ref`, `reactive`, `computed`, `watch`, `onMounted`; the reusable `composables/useToast.js`.
- *Pinia*: `stores/auth.js`, `tasks.js`, `users.js` (setup-store style, state + getters + actions).
- *Vue Router & guards*: `router/index.js` has a global `beforeEach` guard using `meta.requiresAuth`, `meta.guestOnly` and `meta.roles`; lazy-loaded routes; `redirect` query after login; 403 and 404 pages.

**Node.js**
- *Express routing*: `routes/*.js` with `express.Router()`, route chaining, route-level middleware.
- *Authentication middleware*: `middleware/auth.js` (`protect` verifies the JWT, `authorize` checks roles).
- *MongoDB & Mongoose*: `models/User.js` (hooks, methods, validation) and `models/Task.js` (refs, `populate`, indexes).

## Troubleshooting

- **`MongoDB connection failed`**: start MongoDB (`mongod`) or put your Atlas URI in `backend/.env`.
- **Login says invalid credentials**: run `npm run seed` in `backend/`.
- **Port already in use**: change `PORT` in `backend/.env` and the proxy target in `frontend/vite.config.js`.
- **Blank page or 401 loop**: clear `localStorage` for `localhost:5173` (DevTools → Application) and reload.

## Ideas to extend it

- Pagination and sorting on the tasks list
- Task comments and activity log
- Refresh tokens and logout on all devices
- Input validation with `express-validator` / `zod`
