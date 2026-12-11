# Project Management Platform — Backend API

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=JSON%20web%20tokens&logoColor=white)
![Nodemailer](https://img.shields.io/badge/Mailtrap_SMTP-22D172?style=for-the-badge&logo=maildotru&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black)

A robust, RESTful backend service for a **Project Management Platform** built with **Node.js**, **Express.js**, and **MongoDB**. It features dual-token JWT authentication (Access & Refresh tokens), email verification & password recovery workflows via SMTP (Mailtrap), project and workspace management, task tracking, and team collaboration.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Code Formatting](#code-formatting)
- [Author](#author)
- [License](#license)

---

## Features

- **Dual-Token Authentication:** Secure user registration, login, and session persistence using short-lived **Access Tokens** (`1d`) and long-lived **Refresh Tokens** (`10d`).
- **Email & Password Recovery Workflows:** Automated transactional emails for account verification and forgot-password reset links using **Mailtrap SMTP**.
- **Role-Based Access Control (RBAC):** Granular permissions across Admins, Project Managers, and Team Members.
- **Project & Workspace Organization:** Create, update, archive, and delete projects with customizable workflows and deadlines.
- **Task Management:** Full CRUD lifecycle for tasks with priority levels, status boards (`To Do`, `In Progress`, `Review`, `Done`), due dates, and member assignments.
- **Team Collaboration & Activity:** Invite members to workspaces, manage project roles, and post comments/updates on tasks.
- **Centralized Error Handling & Validation:** Standardized API response wrappers, async error handlers, and request payload validation.

---

## Tech Stack

| Category | Technology | Badge |
| :--- | :--- | :--- |
| **Runtime Environment** | Node.js | ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white) |
| **Web Framework** | Express.js | ![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white) |
| **Database & ODM** | MongoDB / Mongoose | ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white) |
| **Authentication** | JSON Web Tokens (JWT) | ![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=JSON%20web%20tokens&logoColor=white) |
| **Email Testing / SMTP** | Mailtrap / Nodemailer | ![Mailtrap](https://img.shields.io/badge/Mailtrap-22D172?style=flat-square&logo=maildotru&logoColor=white) |
| **Dev Tools & Linting** | Nodemon, Prettier, Dotenv | ![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=flat-square&logo=prettier&logoColor=black) |

---

## Project Structure

```text
project-management-platform-backend/
├── src/
│   ├── config/          # Database connection & environment setup
│   ├── controllers/     # Request handlers & core business logic
│   ├── middlewares/     # JWT auth verification, RBAC guards & error handlers
│   ├── models/          # Mongoose schemas (User, Project, Task, Comment)
│   ├── routes/          # Express API route definitions
│   ├── utils/           # Email templates, Mailtrap sender, ApiError & ApiResponse
│   └── app.js           # Express app configuration, CORS & global middlewares
├── .env                 # Environment variables (excluded from Git)
├── .gitignore           # Ignored files and folders
├── .prettierignore      # Files excluded from Prettier formatting
├── .prettierrc          # Prettier code style configuration
├── package.json         # Project metadata, scripts & dependencies
└── server.js            # Server entry point (listens on PORT 3000)
```

---

## Prerequisites

Make sure you have the following installed and configured before setting up the project:

- **[Node.js](https://nodejs.org/)** (v18.x or higher recommended)
- **[npm](https://www.npmjs.com/)** (comes bundled with Node.js)
- **[MongoDB Atlas](https://www.mongodb.com/cloud/atlas)** account or local MongoDB server
- **[Mailtrap](https://mailtrap.io/)** account for testing SMTP email delivery

---

## Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/krunal-viradiya/project-management-platform-backend.git
   cd project-management-platform-backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory of the project:
   ```bash
   touch .env
   ```
   Copy the environment template from the section below into your `.env` file and fill in your credentials.

---

## Environment Variables

Configure the following variables in your `.env` file:

```env
# Server Configuration
PORT=3000
SERVER_URL=http://localhost:3000
CORS_ORIGIN=*
# For production, restrict CORS_ORIGIN to your frontend domain(s):
# CORS_ORIGIN=https://websitename.com

# MongoDB Connection
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/projmanage?retryWrites=true&w=majority

# JWT Authentication Secrets & Expiry
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d

REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

# Mailtrap SMTP Configuration (Email Verification & Password Reset)
MAILTRAP_SMTP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_SMTP_PORT=2525
MAILTRAP_SMTP_USER=your_mailtrap_smtp_user
MAILTRAP_SMTP_PASS=your_mailtrap_smtp_pass

# Frontend Redirect URLs
FORGOT_PASSWORD_REDIRECT_URL=http://localhost:3000/forgot-password
```

### Variable Reference

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Port number where the Express server runs | `3000` |
| `SERVER_URL` | Base URL of the backend server | `http://localhost:3000` |
| `CORS_ORIGIN` | Allowed frontend origin(s) for Cross-Origin requests | `*` |
| `MONGO_URI` | MongoDB Atlas connection string (`projmanage` database) | `mongodb+srv://...` |
| `ACCESS_TOKEN_SECRET` | Secret key used to sign short-lived JWT access tokens | `your_secret_key` |
| `ACCESS_TOKEN_EXPIRY` | Expiration duration for access tokens | `1d` |
| `REFRESH_TOKEN_SECRET` | Secret key used to sign long-lived JWT refresh tokens | `your_refresh_secret` |
| `REFRESH_TOKEN_EXPIRY` | Expiration duration for refresh tokens | `10d` |
| `MAILTRAP_SMTP_HOST` | Mailtrap sandbox SMTP server host | `sandbox.smtp.mailtrap.io` |
| `MAILTRAP_SMTP_PORT` | Mailtrap SMTP port | `2525` |
| `MAILTRAP_SMTP_USER` | Mailtrap inbox SMTP username | `<mailtrap_user>` |
| `MAILTRAP_SMTP_PASS` | Mailtrap inbox SMTP password | `<mailtrap_pass>` |
| `FORGOT_PASSWORD_REDIRECT_URL` | Client URL users are directed to for resetting passwords | `http://localhost:3000/forgot-password` |

---

## Running the Application

- **Development Mode (auto-restarts on file changes via Nodemon):**
  ```bash
  npm run dev
  ```

- **Production Mode:**
  ```bash
  npm start
  ```

Once running, the API will be accessible at:
```text
http://localhost:3000
```

---

## API Endpoints

### Authentication & Users
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Register a new user & send verification email | No |
| `POST` | `/api/v1/auth/login` | Log in & receive Access + Refresh tokens | No |
| `POST` | `/api/v1/auth/logout` | Log out & invalidate refresh token | Yes |
| `POST` | `/api/v1/auth/refresh-token` | Generate a new access token using refresh token | No |
| `POST` | `/api/v1/auth/forgot-password` | Send password reset link via Mailtrap SMTP | No |
| `POST` | `/api/v1/auth/reset-password/:token` | Reset password using token | No |
| `GET` | `/api/v1/auth/current-user` | Fetch authenticated user profile | Yes |

### Projects
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/projects` | Get all projects for the logged-in user | Yes |
| `POST` | `/api/v1/projects` | Create a new project | Yes |
| `GET` | `/api/v1/projects/:projectId` | Get detailed information for a specific project | Yes |
| `PATCH` | `/api/v1/projects/:projectId` | Update project name, description, or status | Admin / PM |
| `DELETE` | `/api/v1/projects/:projectId` | Delete a project | Admin |

### Tasks
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/projects/:projectId/tasks` | Retrieve all tasks within a project | Yes |
| `POST` | `/api/v1/projects/:projectId/tasks` | Create a new task inside a project | Yes |
| `PATCH` | `/api/v1/tasks/:taskId` | Update task status, priority, or assignee | Yes |
| `DELETE` | `/api/v1/tasks/:taskId` | Remove a task from a project | Admin / PM |

---

## Code Formatting

This project enforces consistent code style using **Prettier**. To format all files across the repository:

```bash
npx prettier --write .
```

---

## Author

**Krunal Viradiya**  
- GitHub: [@krunal-viradiya](https://github.com/krunal-viradiya)  
- Repository: [project-management-platform-backend](https://github.com/krunal-viradiya/project-management-platform-backend)

---

## License

This project is licensed under the **MIT License**.
