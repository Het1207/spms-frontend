# SPMS Frontend

**Student Project Management System** — A role-based React + Vite + Tailwind CSS frontend for managing academic projects, tasks, scores, and reports.

---

## 🚀 Quick Start

```bash
cd spms-frontend
npm install
npm run dev
```

The app will be available at **http://localhost:5173**

---

## 🔐 Demo Credentials

| Role    | Email                 | Password     |
|---------|-----------------------|--------------|
| Admin   | admin@spms.edu        | Admin@123    |
| Faculty | faculty1@spms.edu     | Faculty@123  |
| Student | student1@spms.edu     | Student@123  |

> All demo credentials are shown as clickable auto-fill buttons on the login page.

---

## 🔌 Connecting to Your .NET Web API

1. Open `.env` in the project root
2. Change the values:
   ```env
   VITE_API_BASE_URL=https://your-api-url.com/api
   VITE_USE_MOCK=false
   ```
3. Restart the dev server

When `VITE_USE_MOCK=false`, all service files (`src/services/`) will call the real API endpoints using native `fetch` with JWT Bearer token authentication.

### API Endpoint Contract

| Service              | Endpoints Expected                                        |
|---------------------|-----------------------------------------------------------|
| Auth                | `POST /auth/login`                                        |
| Users               | `GET/POST /users`, `PUT/DELETE /users/:id`                |
| Roles               | `GET/POST /roles`, `PUT/DELETE /roles/:id`                |
| Projects            | `GET/POST /projects`, `PUT/DELETE /projects/:id`          |
| Tasks               | `GET/POST /tasks`, `PUT/DELETE /tasks/:id`                |
| Task Score          | `PUT /tasks/:id/score`                                    |
| Task Status         | `PUT /tasks/:id/status`                                   |

---

## 📁 Folder Structure

```
src/
├── assets/            Static assets
├── components/
│   ├── layout/        Sidebar, Topbar
│   ├── Badges.jsx     StatusBadge, PriorityBadge, RoleBadge, ActiveBadge
│   ├── DataTable.jsx  Generic sortable/searchable/paginated table
│   ├── Modal.jsx      Modal + ConfirmDeleteDialog
│   ├── StatCard.jsx   Dashboard stat card
│   └── ui.jsx         PageHeader, ProgressBar, FormField, ActionButtons, EmptyState
├── context/
│   └── AuthContext.jsx JWT auth + role state
├── data/
│   └── mockData.js    Seed data (roles, users, projects, tasks)
├── layouts/
│   └── DashboardLayout.jsx  Sidebar + Topbar layout
├── pages/
│   ├── auth/          LoginPage
│   ├── dashboard/     AdminDashboard, FacultyDashboard, StudentDashboard
│   ├── profile/       ProfilePage
│   ├── admin/         ManageRoles, ManageUsers, RoleUserManagement
│   ├── projects/      ProjectList, ProjectDetail, ProjectForm
│   ├── tasks/         TaskList, TaskDetail, TaskForm
│   ├── scores/        ScoresRemarks
│   └── reports/       Reports
├── routes/
│   ├── AppRouter.jsx  Full route map
│   └── ProtectedRoute.jsx  Role-gated wrapper
└── services/
    ├── api.js          Fetch wrapper with JWT headers
    ├── userService.js
    ├── roleService.js
    ├── projectService.js
    └── taskService.js
```

---

## 🧰 Tech Stack

| Technology        | Purpose                          |
|-------------------|----------------------------------|
| React 18 + Vite   | Core framework + build tool      |
| Tailwind CSS v3   | Styling                          |
| React Router v6   | SPA routing + route guards       |
| React Hook Form   | Form validation                  |
| Recharts          | Dashboard charts                 |
| lucide-react      | Icons                            |
| react-hot-toast   | Toast notifications              |
| date-fns          | Date formatting                  |
| Native `fetch`    | HTTP requests (no axios)         |

---

## 👥 Roles & Access

| Feature               | Admin | Faculty | Student |
|-----------------------|-------|---------|---------|
| Manage Roles          | ✅    | ❌      | ❌      |
| Manage Users          | ✅    | ❌      | ❌      |
| Role Assignment       | ✅    | ❌      | ❌      |
| All Projects          | ✅    | ❌      | ❌      |
| My Projects           | ✅    | ✅      | ❌      |
| My Project (assigned) | ❌    | ❌      | ✅      |
| Create/Edit Projects  | ✅    | ✅      | ❌      |
| Create/Edit Tasks     | ✅    | ✅      | ❌      |
| Assign Scores         | ✅    | ✅      | ❌      |
| View Scores           | ✅    | ✅      | ✅      |
| Reports               | ✅    | ✅      | ❌      |

---

## 📦 Production Build

```bash
npm run build
```

The built files will be in the `dist/` folder, ready to serve from any static host or your .NET app's `wwwroot`.
