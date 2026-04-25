# API Documentation (Single Source of Truth)

## Base URL
`http://localhost:3001`

---

## 1. Auth & Users

### 1.1 Signup
- **Endpoint**: `POST /api/auth/signup`
- **Body**: `{ "name", "email", "password", "role" ("worker" | "employer"), "skills" (array), "safetyContacts" (array) }`
- **Response**: `{ "token", "user": { "id", "name", "email", "role", "trustScore" } }`

### 1.2 Login
- **Endpoint**: `POST /api/auth/login`
- **Body**: `{ "email", "password" }`
- **Response**: `{ "token", "user": { "id", "name", "email", "role", "trustScore" } }`

### 1.3 Get Current User
- **Endpoint**: `GET /api/users/me`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ "id", "name", "email", "role", "skills", "safetyContacts", "trustScore" }`

---

## 2. Jobs

### 2.1 Get All Jobs
- **Endpoint**: `GET /api/jobs`
- **Query Params**: `?category=tech` or `?category=non-tech` (optional)
- **Response**: `[ { "id", "title", "category", "isRemote", "employerId", "riskLevel" }, ... ]`

### 2.2 Get Job by ID
- **Endpoint**: `GET /api/jobs/:id`
- **Response**: `{ "id", "title", "category", "isRemote", "employerId", "riskLevel", "employer": { "name", "trustScore" }, "reviews": [ ... ] }`

---

## 3. Orders & Work

### 3.1 Accept Job (Create Order)
- **Endpoint**: `POST /api/orders`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ "jobId" }`
- **Response**: `{ "id", "jobId", "workerId", "status": "active", "checkIns": [] }`

### 3.2 Get Worker's Orders
- **Endpoint**: `GET /api/orders/my-work`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `[ { "id", "jobId", "status", "job": { "title" }, "checkIns": [] }, ... ]`

### 3.3 Check-in (Safety System)
- **Endpoint**: `POST /api/orders/:id/checkin`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ "message": "Checked in", "checkIns": [ "timestamp", ... ] }`

### 3.4 Complete Work
- **Endpoint**: `POST /api/orders/:id/complete`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ "id", "status": "completed" }`

### 3.5 Employer Confirm (Mock Escrow)
- **Endpoint**: `POST /api/orders/:id/confirm`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ "id", "status": "paid" }`

---

## 4. Reviews

### 4.1 Create Review
- **Endpoint**: `POST /api/reviews`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ "orderId", "rating", "comment" }`
- **Response**: `{ "id", "orderId", "rating", "comment", "authorId" }`
