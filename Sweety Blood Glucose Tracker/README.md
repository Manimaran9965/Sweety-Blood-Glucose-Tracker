# Sweety – Blood Glucose Tracker

Sweety is a full-stack web application designed to help users record, manage and monitor their daily blood glucose readings. It provides secure authentication, glucose reading management and analytical reports through a responsive and user-friendly interface.

## Features

### Authentication and Security

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected REST API endpoints
- User-specific data access

### Glucose Reading Management

- Add, view, edit and delete glucose readings
- Four predefined daily time slots:
  - Morning (Fasting)
  - After Breakfast
  - After Lunch
  - After Dinner
- Glucose value validation between 40 and 600 mg/dL
- Maximum four readings per day
- Duplicate reading prevention
- Future date restriction
- Reading history

### Reports and Analytics

- Daily Report
- Month-to-Date (MTD) Report
- Previous Monthly Report
- Highest glucose value
- Lowest glucose value
- Average glucose value rounded to one decimal place
- Total reading count
- Visual dashboard

### Additional Features

- Automatic database schema initialization
- Demo account and sample data generation
- Automated backend API testing
- Responsive user interface

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcrypt |
| API Communication | Axios |
| Routing | React Router |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Testing | Jest, Supertest |
| Version Control | Git, GitHub |

## System Architecture

```text
React Frontend
      |
      | REST API / JSON
      v
Express.js Backend
      |
      | JWT Authentication
      | Business Logic
      | Input Validation
      v
PostgreSQL Database
```

The application follows a client-server architecture with separate frontend, backend and database layers.

## Project Structure

```text
Sweety Blood Glucose Tracker/
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── initDb.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── app.js
│   │   ├── server.js
│   │   └── seed.js
│   ├── tests/
│   │   └── app.test.js
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── Frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── App.jsx
│   ├── package.json
│   └── package-lock.json
├── .gitignore
└── README.md
```

## Prerequisites

Before running the application, ensure the following software is installed:

- Node.js 24 LTS or a compatible version
- npm
- PostgreSQL
- Git
- pgAdmin (optional)

## Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/Manimaran9965/Sweety-Blood-Glucose-Tracker.git
```

Navigate to the cloned repository and locate the directory containing the Backend and Frontend folders.

### Step 2: Create the PostgreSQL Database

Create an empty PostgreSQL database named:

```text
sweety_db
```

Alternatively, execute the following command in PostgreSQL:

```sql
CREATE DATABASE sweety_db;
```

Manual table creation is not required. The backend automatically initializes the required database tables during startup.

### Step 3: Configure the Backend

Navigate to the Backend directory:

```bash
cd Backend
npm install
```

Create a `.env` file using the provided `.env.example` file as a reference.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

For Linux or macOS:

```bash
cp .env.example .env
```

Configure the following environment variables:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_NAME=sweety_db

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

Replace the placeholder values with your PostgreSQL credentials and a strong JWT secret.

A secure random JWT secret can be generated using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 4: Start the Backend

```bash
npm run dev
```

During startup, the backend:

1. Connects to PostgreSQL.
2. Initializes the required database tables.
3. Applies the table definitions and constraints when creating new tables.
4. Starts the Express server after successful initialization.

The initialization process preserves existing database records.

Backend URL:

http://localhost:5000

Health Check:

http://localhost:5000/api/health

Expected health check response:

```json
{
  "message": "Sweety API is running"
}
```

### Step 5: Configure and Start the Frontend

Open a new terminal and navigate to the Frontend directory:

```bash
cd Frontend
npm install
npm run dev
```

Open the application in your browser:

http://localhost:5173

The frontend is configured to communicate with the backend running on port 5000.

## Automatic Database Initialization

The application automatically creates the required tables using PostgreSQL's `CREATE TABLE IF NOT EXISTS` statements.

The database itself must already exist, and the configured PostgreSQL user must have permission to create tables.

### Users Table

Stores registered user information, including:

- User ID
- Name
- Email address
- Hashed password

### Readings Table

Stores blood glucose readings, including:

- Reading ID
- User ID
- Reading date
- Time slot
- Glucose value
- Created timestamp
- Updated timestamp

### Database Relationship

```text
Users
  |
  | One-to-Many
  |
Readings
```

Each user can have multiple glucose readings, and every reading belongs to a registered user.

Database constraints enforce valid glucose values, valid time slots, unique daily time slots and referential integrity.

Existing tables and records are preserved during initialization. Future schema changes would require database migrations.

## Demo Account and Sample Data

After starting the backend successfully for the first time, open another terminal in the Backend directory and execute:

```bash
npm run seed
```

The seed script creates a demonstration account and inserts sample glucose readings.

### Demo Credentials

| Field | Value |
|---|---|
| Email | demo@sweety.com |
| Password | Sweety@123 |

The demo data includes readings for November and December 2026.

Select December 19, 2026, to explore:

- Daily glucose readings
- Month-to-date report
- Previous monthly report
- Reading history

The seed script prevents duplicate readings when executed multiple times.

The demo account is intended for local demonstration purposes only.

## Application Workflow

```text
Register / Login
       |
       v
    Dashboard
       |
       v
 Add Glucose Reading
       |
       v
   Reading History
       |
       +---- Edit Reading
       |
       +---- Delete Reading
       |
       v
 Reports and Analytics
```

## REST API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate user and generate JWT |
| GET | /api/auth/profile | Verify user authentication |

### Glucose Reading Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/readings | Create a glucose reading |
| GET | /api/readings | Retrieve authenticated user's readings |
| PUT | /api/readings/:id | Update an existing reading |
| DELETE | /api/readings/:id | Delete an existing reading |

### Report Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reports/daily?date=YYYY-MM-DD | Generate daily report |
| GET | /api/reports/mtd?date=YYYY-MM-DD | Generate month-to-date report |
| GET | /api/reports/monthly?date=YYYY-MM-DD | Generate previous monthly report |

### Health Check Endpoint

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Verify backend availability |

### Authorization

Protected API endpoints require a valid JWT token in the request header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Sample Glucose Reading Request

```json
{
  "reading_date": "2026-12-19",
  "time_slot": "MORNING",
  "glucose_value": 100
}
```

## Business Rules

| Rule | Description |
|---|---|
| Glucose Range | 40–600 mg/dL |
| Data Type | Integer values only |
| Maximum Daily Readings | Four readings per user |
| Duplicate Prevention | One reading per date and time slot |
| Date Validation | Future dates are not allowed |
| Authentication | Valid JWT required for protected endpoints |
| Data Isolation | Users can access only their own readings |
| Average Calculation | Rounded to one decimal place |

### Supported Time Slots

| Value | Description |
|---|---|
| MORNING | Morning (Fasting) |
| AFTER_BREAKFAST | After Breakfast |
| AFTER_LUNCH | After Lunch |
| AFTER_DINNER | After Dinner |

## Report Calculation Logic

### Daily Report

Displays all glucose readings for the selected date, including the highest, lowest, average and total reading count.

### Month-to-Date Report

Calculates glucose statistics from the first day of the selected month through the selected date.

Example:

```text
Selected Date: December 19, 2026
Report Period: December 1–19, 2026
```

### Monthly Report

Calculates glucose statistics for the entire month preceding the selected date's month.

Example:

```text
Selected Date: December 19, 2026
Report Period: November 1–30, 2026
```

## Automated Testing

The backend includes automated API tests implemented using Jest and Supertest.

Run the following command from the Backend directory:

```bash
npm test
```

### Test Results

The initial automated test suite produced the following results:

| Metric | Result |
|---|---|
| Test Suites | 1 Passed |
| Total Test Cases | 17 |
| Passed | 17 |
| Failed | 0 |
| Pass Rate | 100% |
| Execution Time | 2.081 seconds |

### Automated Test Coverage

- Health API response
- Missing JWT token
- Invalid JWT token
- Valid JWT authentication
- Registration input validation
- Login input validation
- Invalid glucose values
- Missing glucose values
- Future date validation
- Invalid time slots
- Glucose reading retrieval
- Daily report calculations

The automated tests use mocked PostgreSQL responses, allowing API behavior to be tested without creating a separate testing database or modifying existing database records.

Actual SQL execution, database constraints, complete user data isolation, duplicate prevention and MTD/monthly calculations are not covered by the current automated test suite.

## Security Implementation

- bcrypt password hashing
- JWT-based authentication
- Parameterized PostgreSQL queries
- Server-side input validation
- User-specific data filtering
- Database-level constraints
- Environment-based credential management
- Sensitive credentials excluded from Git version control

## Available Commands

### Backend

| Command | Description |
|---|---|
| npm install | Install backend dependencies |
| npm run dev | Start development server |
| npm start | Start backend server |
| npm run seed | Generate demo account and sample data |
| npm test | Execute automated API tests |

### Frontend

| Command | Description |
|---|---|
| npm install | Install frontend dependencies |
| npm run dev | Start frontend development server |
| npm run build | Generate production build |
| npm run preview | Preview production build |

## Troubleshooting

### Database Connection Failed

- Ensure PostgreSQL is running.
- Verify database credentials in the `.env` file.
- Confirm that the configured database exists.
- Check the PostgreSQL port.
- Ensure the database user has the required permissions.

### Backend Port Already in Use

Ensure port 5000 is available. If the backend port is changed, update the frontend API configuration accordingly.

### Frontend Cannot Connect to Backend

- Ensure the backend server is running.
- Verify the API base URL.
- Confirm the backend port matches the frontend configuration.

### Demo Account Not Available

Start the backend successfully to initialize the database tables, then execute:

```bash
npm run seed
```

## Design Decisions and Limitations

- React and Vite provide a component-based frontend and fast development environment.
- Express.js provides a lightweight REST API architecture.
- PostgreSQL provides relational data storage and database-level constraints.
- JWT enables stateless authentication.
- Automatic schema initialization simplifies local installation.
- Mock-based testing avoids modifying existing database records.
- Full database integration testing and automated frontend testing remain potential improvements.
- The application is intended for glucose tracking and is not a medical diagnosis tool.


## Project Demonstration

The demonstration video showcases the core functionality of the Sweety Blood Glucose Tracker, including:

- User registration and login
- Dashboard
- Glucose reading management
- Input validation
- Daily, MTD and monthly reports

[Watch Project Demonstration Video](https://drive.google.com/file/d/1-0_nX9tySrK81q3Mkz55i_mAhPoJwYKt/view?usp=drive_link)




## Docker Compose Support

Docker configuration is included to simplify application setup and deployment.

Separate containers for React frontend, Node.js backend and PostgreSQL.

Automatic database schema initialization.

Persistent database storage using Docker volumes.

Environment-based configuration.

Single-command application startup.

Run Using Docker

Configure the environment variables using .env.example, then execute:

docker compose up -d --build

Application URLs:

Frontend: http://localhost:5173

Backend: http://localhost:5000

To stop the containers:

docker compose down

Note: Docker configuration has been implemented but has not been runtime-tested. Docker runtime verification is planned as a future improvement.


## 🔷 Future Enhancements

- **Forgot Password and Password Reset:** Allow users to securely reset forgotten passwords through email verification and time-limited reset links.

- **SMTP Email Integration:** Integrate SMTP services to send password reset emails, reminders and important account notifications.

- **Glucose Measurement Reminders:** Send scheduled notifications to remind users to measure and record their blood glucose levels.

- **Missed Reading Notifications:** Automatically remind users when they have not completed their scheduled daily glucose readings.

- **Abnormal Glucose Alerts:** Automatically notify users when their glucose readings fall outside clinician-defined target ranges.

- **Doctor Notification System:** Automatically send alerts to assigned doctors when abnormal glucose readings are detected, with patient consent.

- **Doctor Dashboard:** Introduce a dedicated doctor role to monitor assigned patients, review glucose history and analyze reports.

- **PDF and Excel Report Export:** Allow users to download glucose reports and share them with healthcare professionals.

- **Docker Runtime Verification:** Complete Docker container testing and production deployment verification.

- **Advanced Analytics:** Provide weekly and yearly glucose trends and personalized health insights.