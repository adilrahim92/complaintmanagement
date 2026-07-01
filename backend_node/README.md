# CampusCare Backend

Node.js + Express.js + MongoDB backend for the CampusCare University Complaint Management System.

## Features

- JWT authentication with bcrypt password hashing
- Role-based access control for Student, Faculty, Staff, Admin, Department Staff, and HOD
- Complaint submission with optional image upload
- Rule-based complaint analyzer for department, category, and priority detection
- MongoDB-backed in-app notifications
- Feedback and sentiment analysis
- Analytics endpoints for overview, departments, monthly trends, and feedback summaries
- Seed scripts for departments and sample data

## Folder Structure

```text
backend_node/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    seed/
    services/
    uploads/
    utils/
    validators/
    app.js
    server.js
  .env.example
  package.json
```

## Setup

```bash
cd backend_node
npm install
cp .env.example .env
```

Update `.env` with your MongoDB URI, JWT secret, and allowed university domain.

## Run

```bash
npm run dev
```

Production:

```bash
npm start
```

## Seed Data

Seed departments:

```bash
npm run seed:departments
```

Seed departments, users, complaints, and sample feedback:

```bash
npm run seed:sample
```

Sample credentials use the email domain configured in `.env` and password `Password123`.

## API Base URL

```text
http://localhost:5000/api
```

## Main Endpoints

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Users

- `GET /users`
- `GET /users/:id`
- `PATCH /users/:id`
- `PATCH /users/:id/status`

### Departments

- `POST /departments`
- `GET /departments`
- `GET /departments/:id`
- `PATCH /departments/:id`
- `DELETE /departments/:id`

### Complaints

- `POST /complaints`
- `GET /complaints`
- `GET /complaints/my`
- `GET /complaints/:id`
- `PATCH /complaints/:id/status`
- `PATCH /complaints/:id/assign`
- `PATCH /complaints/:id/reassign`

### Feedback

- `POST /feedback`
- `GET /feedback`
- `GET /feedback/complaint/:complaintId`

### Notifications

- `GET /notifications`
- `PATCH /notifications/:id/read`
- `PATCH /notifications/read-all`

### Analytics

- `GET /analytics/overview`
- `GET /analytics/departments`
- `GET /analytics/monthly`
- `GET /analytics/feedback`

## Uploads

Complaint images are uploaded with `multipart/form-data` using the `image` field and served from `/uploads/<filename>`.

## Notes

- No Firebase or third-party push service is used.
- Notifications are stored in MongoDB and fetched through REST APIs.
- The analyzer is isolated in `src/services/complaintAnalyzer.service.js` so it can be replaced later with AI/ML logic.
