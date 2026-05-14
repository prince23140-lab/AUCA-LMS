# AUCA LMS (Library Management System)

AUCA LMS is a comprehensive, full-stack Library Management System designed to handle book inventory, manage student borrow requests, and provide administrative oversight for library operations.

## 🚀 Features

- **Role-Based Access Control:** Distinct interfaces and permissions for Students, Librarians, and Administrators.
- **Book Inventory Management:** Add, update, and track total and available quantities of books.
- **Borrow Request Workflow:** End-to-end flow from a student requesting a book, to librarian approval, to final return.
- **Real-time Notifications:** Users are notified about the status of their requests.
- **Fully Dockerized:** Easy deployment and local development using Docker Compose.

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router DOM
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **Language:** TypeScript

### Backend
- **Framework:** Node.js with Express.js
- **Database ORM:** Prisma
- **Authentication:** JSON Web Tokens (JWT) & bcrypt for password hashing
- **Language:** TypeScript

### Infrastructure / Database
- **Database:** PostgreSQL
- **Containerization:** Docker & Docker Compose

## 👥 System Actors & Roles

The system operates around three distinct user roles, ensuring secure and logical separation of concerns.

### 1. `STUDENT` (The End User)
- **Role:** The primary consumer of the library.
- **Capabilities:**
  - Browse the library catalog.
  - Check book availability.
  - Submit requests to borrow books (`BorrowRequest`).
  - Receive notifications regarding request approvals or rejections.

### 2. `LIBRARIAN` (The Operations Manager)
- **Role:** Manages the day-to-day fulfillment of library operations.
- **Capabilities:**
  - Manage book inventory (Add new books, update `totalQuantity` and `availableQuantity`).
  - Review incoming `BorrowRequest`s from Students.
  - Approve or Reject pending requests.
  - Process returned books and update system inventory.

### 3. `ADMIN` (The System Administrator)
- **Role:** Has the highest level of access, overseeing the platform.
- **Capabilities:**
  - Complete user management (Create, update, suspend accounts).
  - Provision employee accounts (e.g., assigning the `LIBRARIAN` role).
  - System-wide auditing and oversight of all records (Users, Books, Requests).

## 📖 Primary Use Cases

### 1. Borrowing a Book Workflow
1. **Initiation:** A `STUDENT` logs in, browses the catalog, and clicks "Request to Borrow". A `BorrowRequest` is created with a `PENDING` status.
2. **Processing:** A `LIBRARIAN` logs in, checks physical stock, and either `APPROVES` or `REJECTS` the request. If approved, the book's `availableQuantity` decreases by 1, and the student is notified.
3. **Return:** After the student is finished, they return the book. The `LIBRARIAN` marks the request as `RETURNED`, which increments the `availableQuantity` back up by 1.

### 2. System Management
1. **Staffing:** The `ADMIN` creates user accounts for newly hired library staff and assigns them the `LIBRARIAN` role.
2. **Auditing:** The `ADMIN` views high-level metrics (total books borrowed, active requests) to monitor library performance.

## ⚙️ Prerequisites

To run this project locally, you will need:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Docker](https://www.docker.com/) and Docker Compose

## 🏃‍♂️ Getting Started

### Using Docker (Recommended)

The easiest way to get the entire stack (Database, Backend, Frontend) running is via Docker Compose.

1. **Clone the repository and navigate to the project directory:**
   ```bash
   cd "AUCA LMS"
   ```

2. **Start the containers:**
   ```bash
   docker-compose up --build
   ```
   *This command will build the frontend, backend, and set up the PostgreSQL database in the background.*

3. **Access the Application:**
   - Frontend: `http://localhost:80`
   - Backend API: `http://localhost:3000`
   - PostgreSQL DB: Exposed on port `5433` (to prevent conflicts with local PG instances).

### Manual Local Setup

If you prefer to run the services outside of Docker:

**1. Database**
Ensure you have a PostgreSQL instance running. Update the `DATABASE_URL` in `backend/.env`.

**2. Backend**
```bash
cd backend
npm install
npm run db:push    # Pushes the Prisma schema to the database
npm run seed       # (Optional) Seed the database with initial data
npm run dev
```

**3. Frontend**
```bash
cd frontend
npm install
npm run dev
```

## 📂 Project Structure

```text
AUCA LMS/
├── backend/                  # Express.js API
│   ├── prisma/               # Prisma Schema & Migrations
│   ├── src/                  # Controllers, Routes, and Logic
│   ├── Dockerfile            # Backend Docker configuration
│   └── package.json          
├── frontend/                 # React UI
│   ├── public/               # Static assets
│   ├── src/                  # React Components, Pages, Context
│   ├── Dockerfile            # Frontend Docker configuration
│   ├── tailwind.config.js    # Tailwind configuration
│   └── package.json          
├── docker-compose.yml        # Orchestration for DB, Backend, Frontend
└── README.md                 # This file
```
