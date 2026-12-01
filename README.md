# PlaceX AI --- Integration Handoff

**Purpose:** This document explains the completed Admin module and the
shared backend/database contracts so the Student and Recruiter modules
can be integrated without breaking existing work.

## 1. Project overview and status

PlaceX AI is a campus placement management platform with three roles:
**Admin / Placement Officer, Student, and Recruiter**.

**Admin module completed for its agreed scope:** - Dashboard with live
student, recruiter, job, and application counts. - Student list,
search/filter, and details. - Recruiter list and job listings. -
Applications monitoring, search/filter, and details. - API loading,
error, retry, and empty states. - Admin login and protected Admin
APIs. - Student and Recruiter registration frontend connected to the
shared registration API.

The remaining work is integration of the separately developed Student
and Recruiter modules and full end-to-end testing.

## 2. Technology and project structure

**Stack:** Angular + TypeScript + HTML/CSS; ASP.NET Core Web API (.NET
10) + C#; Entity Framework Core; SQL Server LocalDB; JWT Bearer
authentication; Swagger.

``` text
HCL HACKATHON 1/
├── frontend/placex-client/
│   └── src/app/
│       ├── admin/
│       │   ├── dashboard/
│       │   ├── students/
│       │   ├── recruiters-jobs/
│       │   └── applications/
│       └── services/admin.service.ts
└── backend/PlaceX.API/
    ├── Controllers/
    │   ├── AuthController.cs
    │   └── AdminController.cs
    ├── Models/
    │   ├── User.cs
    │   ├── Job.cs
    │   └── JobApplication.cs
    ├── Data/AppDbContext.cs
    ├── Migrations/
    ├── Program.cs
    └── appsettings.json
```

Check the actual repository for the precise current structure before
editing.

## 3. Run the application locally

**Backend** (terminal 1):

``` powershell
cd backend\PlaceX.API
dotnet restore
dotnet run
```

Development URLs: - API: `http://localhost:5037` - Swagger:
`http://localhost:5037/swagger`

**Frontend** (terminal 2):

``` powershell
cd frontend\placex-client
npm install
npx ng serve
```

Frontend: `http://localhost:4200`

If the backend starts on a different port, update the frontend API base
URLs.

## 4. Database and shared models

The backend uses EF Core with SQL Server LocalDB. Development database:
**PlaceXAI_Public_DB** on `(localdb)\\MSSQLLocalDB`.

Development connection string:

``` json
"DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=PlaceXAI_Public_DB;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true"
```

`Program.cs` registers the DbContext using SQL Server; `AppDbContext`
exposes `Users`, `Jobs`, and `JobApplications`. EF Core migrations
manage schema changes. Migration `AddJobsAndApplications` was created
and applied during development. Check migration history before applying
changes elsewhere.

### Entities

**User:** `Id`, `FullName`, `Email`, `PasswordHash`, `Role`, `Branch`,
`CGPA`, `GraduationYear`, `CompanyName`, `Designation`, `CreatedAt`.

Roles are `Admin`, `Student`, and `Recruiter`. Student fields include
Branch, CGPA, GraduationYear; Recruiter fields include CompanyName and
Designation. Public registration supports Student and Recruiter; Admin
is configured separately.

**Job:** `Id`, `Title`, `Description`, `Location`, `JobType`,
`RequiredSkills`, `Salary`, `MinCGPA`, `RecruiterId`, `Recruiter`,
`IsActive`, `CreatedAt`, `Applications`.

**JobApplication:** `Id`, `JobId`, `Job`, `StudentId`, `Student`,
`Status`, `AppliedAt`.

Known EF Core rules: - Unique index on `User.Email`. - Decimal
precision: CGPA `(4,2)`, Salary `(12,2)`, MinCGPA `(4,2)`. - Job →
Recruiter: Restrict delete. - JobApplication → Job: Cascade delete. -
JobApplication → Student: Restrict delete. - Unique composite index on
`(JobId, StudentId)` to prevent duplicate applications by the same
student to the same job.

**All three modules must use this same database, DbContext, and entity
model.** Do not create another users table or separate database.

## 5. Authentication and API contracts

### Authentication endpoints

  Method   Endpoint               Purpose
  -------- ---------------------- ----------------------------------
  POST     `/api/Auth/register`   Register Student or Recruiter
  POST     `/api/Auth/login`      Authenticate user and return JWT

Login response shape:

``` json
{
  "message": "Login successful!",
  "token": "<JWT_TOKEN>",
  "user": {
    "userId": 1,
    "name": "Example User",
    "email": "user@example.com",
    "role": "Admin"
  }
}
```

Registration sends common fields (`fullName`, `email`, `password`,
`role`) plus Student fields (`branch`, `cgpa`, `graduationYear`) or
Recruiter fields (`companyName`, `designation`). Check the current
`AuthController` DTO for exact validation and null handling.

JWT claims include NameIdentifier, Name, Email, and Role. The Admin
Angular service reads the token from `localStorage` key `token` and
sends `Authorization: Bearer <token>`.

Admin endpoints use `[Authorize(Roles = "Admin")]`: - No token →
`401 Unauthorized`. - Valid non-Admin token → `403 Forbidden`. - Valid
Admin token → allowed.

Never hardcode or commit tokens, passwords, or JWT signing keys.

### Admin endpoints

Base URL: `http://localhost:5037/api/Admin`

  ------------------------------------------------------------------------------
  Method                  Endpoint                       Returns
  ----------------------- ------------------------------ -----------------------
  GET                     `/api/Admin/dashboard-stats`   `totalStudents`,
                                                         `totalRecruiters`,
                                                         `totalJobs`,
                                                         `activeJobs`,
                                                         `totalApplications`,
                                                         `pendingApplications`

  GET                     `/api/Admin/students`          Student `Id`,
                                                         `FullName`, `Email`,
                                                         `Branch`, `CGPA`,
                                                         `GraduationYear`,
                                                         `CreatedAt`

  GET                     `/api/Admin/recruiters`        Registered recruiter
                                                         records

  GET                     `/api/Admin/jobs`              Job details plus
                                                         `RecruiterName`,
                                                         `CompanyName`

  GET                     `/api/Admin/applications`      Application details
                                                         plus `StudentName`,
                                                         `StudentEmail`,
                                                         `JobTitle`,
                                                         `CompanyName`,
                                                         `Status`, `AppliedAt`
  ------------------------------------------------------------------------------

These five endpoints were tested with an Admin JWT and returned HTTP 200
during development. Jobs and Applications returned `[]` when no records
existed; that is a valid empty result.

### Admin frontend service

File: `frontend/placex-client/src/app/services/admin.service.ts`

Base URL: `http://localhost:5037/api/Admin`

Methods: `getDashboardStats()`, `getStudents()`, `getRecruiters()`,
`getJobs()`, `getApplications()`. The service attaches the Bearer token
from localStorage.

## 6. Important UI values that are not database features

Do not assume these are persisted backend fields: - `STU001` student IDs
and `APP001` application IDs are generated for display in the UI. -
Student placement status is `Not Updated`; placement-status workflow is
not implemented. - Recruiter status is `Registered`; recruiter
verification is not implemented. - Job deadline is `Not Provided`; no
deadline field is currently returned. - Application CGPA is
`Not Available`; it is not currently returned by the applications API.

If these features are required, coordinate database fields, migrations,
API changes, and frontend updates together.

## 7. Instructions for integrating Student and Recruiter modules

1.  Integrate into the existing Angular app and `backend/PlaceX.API`.
2.  Reuse `AuthController`, JWT flow, `AppDbContext`, and the shared SQL
    Server database.
3.  Use role strings exactly: `Student`, `Recruiter`, `Admin`.
4.  Associate a logged-in Student/Recruiter with the authenticated
    user's database `Id`.
5.  Recruiter-created jobs must save to the shared `Jobs` table with the
    correct `RecruiterId`.
6.  Student job applications must save to `JobApplications` with the
    authenticated `StudentId` and selected `JobId`.
7.  Enforce recruiter job ownership and role permissions in backend
    code, not only in the UI.
8.  Do not rename/remove existing Admin routes, endpoints, models, or
    properties without coordinating.
9.  If schema changes are needed, update EF Core models, migrations, API
    DTOs, and affected frontend code together.
10. Do not invent endpoints or properties; inspect the actual
    controllers and models first.

### Integration acceptance tests

-   Register/login a Student; confirm it appears in Admin Students.
-   Register/login a Recruiter; confirm it appears in Admin Recruiters.
-   Recruiter creates a job; confirm it appears in Admin Jobs and
    dashboard counts.
-   Student applies; confirm the application appears in Admin
    Applications and dashboard counts.
-   Verify Student/Recruiter tokens cannot access Admin endpoints.
-   Verify unauthenticated requests get 401 and non-Admin requests get
    403.

## 8. Git and configuration safety

Do not commit passwords, JWT secrets, access tokens, production
connection strings, `.env` files, `node_modules`, Angular build output,
`.NET bin`, or `.NET obj`. .NET User Secrets were used for sensitive
development configuration. Each teammate may need their own LocalDB and
local settings.

## 9. Prompt to give GPT with this README and the repository

> Read this integration README and inspect the actual repository files
> before making changes. The Admin / Placement Officer module is already
> implemented and connected to the shared ASP.NET Core Web API and SQL
> Server database. Preserve it; do not rebuild or overwrite it.
>
> Integrate the Student and Recruiter modules into the existing Angular
> application and `backend/PlaceX.API`. Reuse the shared `Users`,
> `Jobs`, and `JobApplications` entities, `AppDbContext`,
> `POST /api/Auth/register`, `POST /api/Auth/login`, JWT role claims,
> and existing database. The Admin endpoints are
> `GET /api/Admin/dashboard-stats`, `/students`, `/recruiters`, `/jobs`,
> and `/applications`; they require the Admin role.
>
> First inspect the folder structure, controllers, models, routes,
> services, and current Student/Recruiter code. Identify existing
> features, missing APIs, and contract mismatches before editing. Do not
> invent endpoints or fields. Ensure recruiter-created jobs appear in
> Admin Jobs and student applications appear in Admin Applications.
> Enforce role permissions and recruiter job ownership on the backend.
>
> Work one feature at a time. Preserve existing Admin functionality. For
> every changed file, provide its exact path and complete updated
> contents. Add migrations only when the shared schema genuinely needs
> changes. Finish by testing registration, login, role restrictions, job
> creation, applications, and Admin visibility. Never expose passwords,
> tokens, or secrets.

------------------------------------------------------------------------

**Project goal:** One connected placement platform where Students,
Recruiters, and Placement Officers use the same frontend application,
backend services, authentication system, and database.
