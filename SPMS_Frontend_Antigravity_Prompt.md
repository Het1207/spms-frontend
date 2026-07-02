# Antigravity Prompt — Student Project Management System (SPMS) Frontend

Copy everything below into Antigravity as your build prompt.

---

## PROMPT START

You are building the complete **frontend UI** for a **Student Project Management System (SPMS)** — a role-based web application (Admin / Faculty / Student) that will consume a REST API built with ASP.NET Core. Build a production-quality, fully responsive, role-based frontend.

### 1. Tech Stack
- Framework: **React (Vite) + JavaScript**
- Styling: **Tailwind CSS** (clean, modern SaaS admin-panel aesthetic — NOT a generic Bootstrap template look)
- Routing: **React Router v6** with protected/role-based routes
- State: **JWT authentication** for auth/user/role state
- Forms: **React Hook Form** for validation
Authentication and Authorization: Priority – 4
• Implement secure login functionality using JWT authentication.
• Support logout and token validation mechanisms.
• Restrict access to APIs based on assigned roles and permissions.
• Ensure unauthorized users cannot access protected resources.

- Charts: **Recharts** for dashboard statistics
- Icons: **lucide-react**
- Tables: custom reusable `<DataTable>` component with search, sort, pagination, filter, and row actions (edit/delete icons)
- Notifications: toast system for success/error/validation messages

### 2. Roles & Access Control
Three roles, each with a distinct dashboard and menu set, enforced via route guards:
- **Admin** — full access to everything
- **Faculty** — sees only projects/tasks/students they supervise
- **Student** — sees only their own profile, assigned project, and tasks

Build a role-based sidebar navigation that dynamically renders menu items based on the logged-in user's role.

### 3. Data Model (use this to shape all forms, tables, and API service types)

<!-- ``` -->
User: id, fullName, email, password, mobileNumber, profilePicturePath, role (Admin/Faculty/Student), isActive, isDeleted
Role: id, roleName, description
UserRole: id, roleId, userId
Status: id, statusName, statusCssClass  (e.g. Not Started, In Progress, Completed, Rejected)
Priority: id, priorityName, priorityCssClass  (Low, Medium, High, Critical)
Project: id, projectTitle, description, studentId, facultyId, assignedDate, projectStatus,
         startDate, endDate, totalTasks, completedTasks, progressPercentage, isDeleted
Task: id, allocationId (project), taskTitle, taskDescription, taskStatus, priorityId,
      assignedScore, earnedScore, progressPercentage, startDate, dueDate, completedDate,
      facultyRemarks, studentRemarks, isDeleted
```
SPM_Role
ColumnName DataType Remarks
RoleId int Primary Key
RoleName nvarchar(50) Not Null
Description nvarchar(250) Allow Null

SPM_User
ColumnName DataType Remarks
UserId int Primary Key
FullName nvarchar(150) Not Null
Email nvarchar(150) Not Null , Unique
Password nvarchar(max) Not Null
MobileNumber nvarchar(15) Not Null
ProfilePicturePath nvarchar(500) Image path, Not Null
IsActive bit Not Null
IsDeleted bit Allow Null, Soft Delete


SPM_UserRole
ColumnName DataType Remarks
RolePermissionId int Primary Key
RoleId int Not Null, FK → Roles
UserId Int Not Null, FK → Users


SPM_Status
ColumnName DataType Remarks
StatusID Int Primary Key
StatusName Nvarchar(20) Not Null
StatusCssClass Nvarchar(100) Not Null

SPM_Priority
ColumnName DataType
PriorityID Int Primary Key
PriorityName Nvarchar(20) Not Null
PriortyCssClass Nvarchar(20) Not Null

SPM_Project
ColumnName DataType Remarks
ProjectId int Primary Key
ProjectTitle nvarchar(200) Not Null
Description nvarchar(max) Allow Null
StudentId int Not Null, FK → Users
FacultyId int Not Null, FK → Users
AssignedDate datetime Not Null, Default GETDATE()
IsDeleted bit Allow Null, Soft Delete
ProjectStatus Int Not Null, FK → Status
StartDate datetime Not Null
EndDate datetime Not Null
TotalTasks int Not Null, Auto Updated
CompletedTasks Int Not Null, Auto Updated
ProgressPercentage decimal(5,2) Not Null, Auto Calculated


SPM_Task
ColumnName DataType Remarks
TaskId int Primary Key
AllocationID int Not Null, FK → Allocation
TaskTitle nvarchar(200) Not Null
TaskDescription nvarchar(max) Allow Null
TaskStatus Int Not Null, FK → Status
PriorityID Int Not Null, FK → Priority
AssignedScore decimal(5,2) Not Null, Faculty-defined score
EarnedScore decimal(5,2) Allow Null, Obtained score
ProgressPercentage decimal(5,2) Not Null, Auto Calculated
StartDate datetime Allow Null
DueDate datetime Allow Null
CompletedDate datetime Allow Null
FacultyRemarks nvarchar(500) Allow Null
StudentRemarks nvarchar(500) Allow Null
IsDeleted bit Allow Null, Soft Delete

### 4. Screens To Build (complete list — build all of these)

**A. Authentication & Dashboard**
1. **Login Page** — email/password form, "Remember Me," role-based redirect after login, demo credential hints, gradient hero panel (indigo/purple gradient background, white card with SPMS logo/graduation-cap icon)
2. **Dashboard** (role-aware — build 3 variants):
   - *Admin*: total users, total students, total faculty, total projects, total tasks (stat cards), project status distribution (donut chart), task priority distribution (bar chart)
   - *Faculty*: my supervised projects, pending task reviews, student progress overview
   - *Student*: my project status, my task list with due dates, my progress %, my scores
3. **Profile Page** — view/edit personal info, contact details, profile picture upload

**B. Master Configuration (Admin only)**
4. **Manage Roles** — list page (search, table: Role Name / Description / Actions) + Add/Edit form
5. **Manage Users** — list page (search, filter by Role & Status, table with avatar/name/email/mobile/role badge/status badge/actions) + Add/Edit form (full name, email, password, mobile, role dropdown, status toggle)
6. **Role-User Management** — list page + Add/Edit screen to assign roles to users, prevent duplicate assignments

**C. Project & Task Management**
7. **Manage Projects** — list page (search, status filter, table: title/status/start-end date/assigned faculty+students with task-count badges/actions) + **Detailed View** (project overview, assigned student & faculty, progress bar, linked tasks) + Add/Edit form (title, description, start/end date, status dropdown, supervising faculty dropdown, multi-select assigned students)
8. **Manage Tasks** — list page (search, priority & status filters, table: title/project/priority badge/status dropdown-in-table/assigned-to/due date/actions) + **Detailed View** (task info, scores, remarks, timeline) + Add/Edit form (title, description, project dropdown, priority, status, assigned score, due date, assigned type Student/Team, assigned-to dropdown)
9. **Scores & Remarks** — screen for faculty to assign earned scores and remarks per task, with student-facing read-only remarks view

**D. Dashboards & Reports**
10. **Role-based Dashboards** (covered in #2, but ensure each role gets a distinct, purpose-built view)
11. **Reports** — project progress report, task completion report, student performance report, with export (CSV/PDF button, can be stubbed) and date-range/status filters

### 5. Visual/Design Reference
Match this general style (from the project's mockups):
- Left sidebar: dark/indigo, logo at top ("SPMS Admin" with graduation-cap icon), grouped nav sections (Dashboard / Admin Modules / Project Management), active-item highlight
- Top bar: search input, notification bell, user avatar + name dropdown (top-right)
- Login: full-bleed indigo→purple diagonal gradient background, centered white rounded card, icon badge, "Sign In" primary button, small demo-credentials hint box
- Dashboard: grid of stat cards with icon + big number + label, two charts side by side below (donut + bar)
- List pages: page title + breadcrumb, search bar + filter row (collapsible "Filters"), primary "+ Add X" button top-right, striped/hoverable table, small icon buttons for edit (pencil) and delete (trash) per row, status/priority shown as colored pill badges
- Add/Edit pages: card-contained form, labeled fields, Save (primary) + Back (secondary) buttons
- Use a consistent color system: indigo/blue primary, green = success/active/completed, amber = pending/medium priority, red = danger/high priority/inactive, gray = neutral/not started

### 6. Component Architecture
Build these as reusable components:
- `Sidebar` (role-aware menu config)
- `Topbar`
- `DashboardLayout` (wraps sidebar + topbar + content outlet)
- `StatCard`
- `DataTable` (generic, typed, with search/sort/pagination/filter slots)
- `StatusBadge` / `PriorityBadge`
- `Modal` / `ConfirmDeleteDialog`
- `FormField` wrappers (TextInput, SelectInput, DateInput, TextArea, MultiSelect)
- `ProtectedRoute` (role-gated route wrapper)
- `Toast` provider

### 7. Deliverable Expectations
- Fully working, navigable frontend with mock data (no broken links/screens)
- Responsive down to mobile (sidebar collapses to a drawer/hamburger)
- Clean folder structure: `/pages`, `/components`, `/layouts`, `/services`, `/types`, `/hooks`, `/context`
- Seed mock data for at least: 3 roles, 6 users (mixed roles), 5 projects, 8 tasks — matching the sample data implied above
- Include a `README.md` explaining how to run it and where to plug in the real ASP.NET Core API base URL

## PROMPT END
