# Kanban Board – Full-Stack Task Management System

A microservices-based work planning application with JWT authentication, role-based access control, and a Kanban-style task management interface. Built with Spring Boot (Java), React.js, MySQL, and MongoDB.

---

## Tech Stack

**Backend:** Java 17 · Spring Boot · Spring Security (JWT) · JPA/Hibernate · MySQL · MongoDB  
**Frontend:** React.js · React Router · Axios · Bootstrap · Recharts  
**Other:** OpenAI GPT-4o-mini (AI Insights feature) · Maven

---

## Architecture

The project is split into three services that run independently:

- **auth-service** (port 8081) — handles registration, login, JWT token generation, employee approval workflow, and password reset via email.
- **data-service** (port 8082) — handles projects and tasks, communicates with auth-service internally to validate users.
- **Frontend/work-planner** (port 3000) — React SPA with separate Manager and Employee dashboards.

---

## Prerequisites

Before running the project, make sure you have the following installed:

- Java 17+ and Maven
- Node.js 16+ and npm
- MySQL Server (for auth-service)
- MongoDB Server (for data-service)

---

## Setup

### Step 1 — Start your databases

Start MySQL and MongoDB on their default ports (3306 and 27017 respectively). You can use MySQL Workbench or MongoDB Compass if you prefer a GUI.

### Step 2 — Configure auth-service credentials

Open `auth-service/src/main/resources/application.properties` and update the following with your local MySQL credentials:
```properties
spring.datasource.username=your_mysql_username
spring.datasource.password=your_mysql_password
```

If you want to enable email notifications (for employee approval and password reset), also set:
```properties
spring.mail.enabled=true
spring.mail.username=your_gmail_address
spring.mail.password=your_gmail_app_password
```

Leave `spring.mail.enabled=false` if you want to skip email setup — the app works fully without it.

### Step 3 — Configure the frontend environment

Create a `.env` file inside `Frontend/work-planner/` with the following content:
```
REACT_APP_AUTH_BASE_URL=http://localhost:8081
REACT_APP_DATA_BASE_URL=http://localhost:8082
REACT_APP_API_BASE_URL=http://localhost:3000
OPENAI_API_KEY=your_openai_api_key
```

The `OPENAI_API_KEY` is only needed if you want to use the AI Insights feature in the Manager dashboard. The rest of the app works without it.

### Step 4 — Start the backend services

Open two separate terminal windows and run each service:
```bash
# Terminal 1 — Auth Service
cd auth-service
mvn clean spring-boot:run

# Terminal 2 — Data Service
cd data-service
mvn clean spring-boot:run
```

Both services auto-create their databases on first run. Auth-service creates the MySQL schema and seeds the roles table. Data-service connects to MongoDB and creates collections automatically.

### Step 5 — Start the frontend
```bash
cd Frontend/work-planner
npm install
npm start
```

The app will be available at **http://localhost:3000**.

---

## Quick Launch (Windows)

A PowerShell script is included to start all services at once:
```powershell
.\Kanban Launch.ps1
```

Press `Ctrl+C` to stop all services cleanly.

---

## Default Login Credentials

**Manager Account:**
- Email: `manager@workplanner.com`
- Password: `Manager123`

**Employee Account:**  
Register a new account via the Register page. The manager must approve it from `/manager/approvals` before the employee can log in.

---

## Features

**Manager** can create and manage projects, assign tasks to employees, approve or reject task submissions, settle payments for completed tasks, and view AI-generated insights on project and employee performance.

**Employee** can view assigned tasks on a Kanban board (New → In Progress → Under Review), submit tasks for review, and track their archive of completed work.

---

## Project Structure
```
kanban-board/
├── auth-service/           # Authentication & user management (Spring Boot + MySQL)
├── data-service/           # Projects & tasks (Spring Boot + MongoDB)
├── Frontend/
│   └── work-planner/       # React frontend application
├── dataset/                # Sample MongoDB data for projects and tasks
└── Kanban Launch.ps1       # PowerShell script to start all services
```

---

## Troubleshooting

If **auth-service fails to start**, verify MySQL is running and that your credentials in `application.properties` are correct. Also ensure port 8081 is free.

If **data-service fails to start**, verify MongoDB is running on port 27017 and that auth-service is already up, since data-service calls auth-service on startup to validate tokens.

If **frontend shows CORS errors**, make sure both backend services are running before loading the React app.

If **npm install fails**, try clearing the cache with `npm cache clean --force`, then delete `node_modules` and `package-lock.json` and reinstall.