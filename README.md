# MediSlot — Clinic Appointment Booking System

**CHARUSAT ITUE301 Advanced Web Development Frameworks — Open-Book Practical Examination, SET B**
**Roll Number:** 24aiml062 | **Batch:** C

---

## Problem Statement

A multi-speciality clinic accepts appointments over the phone and records them manually.
Problems: double-booking the same doctor/slot, patients unable to view bookings, slow doctor list during peak hours.

MediSlot solves this by letting patients browse doctors and book/track appointments online, giving doctors a panel to manage availability and move patients through consultation stages, and serving frequently accessed doctor data from an in-memory cache with async reminder processing.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router DOM 7, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose 7) |
| Auth | jsonwebtoken, bcryptjs |
| Cache | node-cache (TTL 60 s) |
| Async events | Node.js EventEmitter (custom class) |
| Config | dotenv, .env, .env.example |

---

## Main Features

- Patient registration and login (bcrypt + JWT, 1 h expiry)
- Browse available doctors (cached, `X-Cache` header)
- Book appointments with live fee preview (in-person or 80 % video fee)
- My appointments with status and visit-type client-side filters
- Cancel booked appointments (slot freed for re-booking)
- Doctor panel: toggle availability, advance appointment status
- Admin login with minimal authentication confirmation
- Async SMS reminder via EventEmitter (non-blocking, 2 s simulated delay)
- Full role-based access control (patient / doctor / admin)

---

## User Roles

| Role | How created | Capabilities |
|---|---|---|
| Patient | Public `/register` | Browse doctors, book, view, cancel appointments |
| Doctor | Seed script | Toggle availability, advance appointment status |
| Admin | Seed script | Login confirmation only |

---

## Project Folder Structure

```
itue301-universityexam-24aiml062-batchC/
├── frontend/
│   ├── src/
│   │   ├── components/   AppointmentCard, NavBar, ProtectedRoute
│   │   ├── pages/        LoginPage, RegisterPage, BookAppointmentPage,
│   │   │                 MyAppointmentsPage, DoctorPanel (lazy), AdminConfirmationPage
│   │   ├── context/      AuthContext.jsx
│   │   ├── services/     api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/           db.js
│   ├── models/           User.js, Doctor.js, Appointment.js
│   ├── middleware/       authGuard, authorize, requestLogger,
│   │                     validateAppointment, errorHandler
│   ├── controllers/      authController, doctorController, appointmentController
│   ├── routes/           authRoutes, doctorRoutes, appointmentRoutes
│   ├── services/         appointmentService.js, doctorCache.js
│   ├── events/           appointmentEvents.js
│   ├── listeners/        reminderListener.js
│   ├── scripts/          seed.js
│   ├── .env.example
│   └── server.js
├── evidence/
├── README.md
└── 24aiml062_SetB_Report.pdf
```

---

## MongoDB Atlas Setup

1. Create a free M0 cluster at https://cloud.mongodb.com
2. Create a database user with read/write access
3. Allow network access from `0.0.0.0/0`
4. Copy the connection string and add `/medislot` before the `?` query string

---

## Environment Variable Setup

**backend/.env** (never commit this file):
```
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/medislot?retryWrites=true&w=majority
JWT_SECRET=replace_with_long_random_secret
PORT=5000
ADMIN_EMAIL=admin@medislot.com
ADMIN_PASSWORD=YourAdminPassword
DOCTOR_EMAIL=doctor@medislot.com
DOCTOR_PASSWORD=YourDoctorPassword
```

**frontend/.env**:
```
VITE_API_URL=http://localhost:5000/api/v1
```

---

## Installation and Running

### Backend
```bash
cd backend
npm install
# configure .env first
node scripts/seed.js    # seeds 3 doctors + doctor + admin accounts
npm start               # or: node server.js
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## API Endpoint Table

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/v1/auth/register | Public | Patient registration |
| POST | /api/v1/auth/login | Public | Login (all roles) |
| GET | /api/v1/doctors | Public | List doctors (cached) |
| PATCH | /api/v1/doctors/:id | Doctor | Toggle own availability |
| POST | /api/v1/appointments | Patient | Book appointment |
| GET | /api/v1/appointments/my | Patient | View own appointments |
| PATCH | /api/v1/appointments/:id/cancel | Patient (owner) | Cancel booked appointment |
| PATCH | /api/v1/appointments/:id/status | Doctor (owner) | Advance appointment status |

---

## Authentication

- Registration always assigns `role: patient`; client-submitted roles are ignored.
- Login returns a JWT (`{ id, role }`, 1 h expiry) for all three roles.
- `authGuard` middleware reads the `Authorization: Bearer <token>` header, verifies the JWT, and attaches `req.user = { id, role }` to the request.
- `authorize(...roles)` middleware checks `req.user.role` and returns HTTP 403 if the role is not permitted.
- Passwords are hashed with bcrypt (salt rounds = 10) and never returned in any response (`select: false` on the User schema).

---

## Richardson Maturity Model

**Level 2** — MediSlot uses meaningful HTTP verbs (GET, POST, PATCH), resource-based URIs (`/doctors`, `/appointments/:id/cancel`), and appropriate status codes (201, 400, 401, 403, 409). It does not implement HATEOAS hypermedia links, so it does not qualify for Level 3.

---

## Lazy Loading — Bundle Size

`DoctorPanel` is loaded with `React.lazy()` and `Suspense`. Its JavaScript chunk is downloaded only when `/doctor` is first opened.

| Build | Main bundle (gzip) | DoctorPanel chunk (gzip) |
|---|---|---|
| Before lazy loading | 106.89 kB | — (included in main) |
| After lazy loading | 106.89 kB | 1.13 kB (separate chunk) |

Build output chunk name: `DoctorPanel-CEm_oHA-.js` (3.02 kB raw, 1.13 kB gzip)

---

## Cache Performance — GET /api/v1/doctors

Measured from `requestLogger` output (server-side response time):

| Request | Response time |
|---|---|
| MISS 1 | 35.39 ms |
| MISS 2 | 34.44 ms |
| MISS 3 | 35.16 ms |
| **Avg MISS** | **35.0 ms** |
| HIT 1 | 0.59 ms |
| HIT 2 | 0.70 ms |
| HIT 3 | 0.60 ms |
| **Avg HIT** | **0.63 ms** |

MISS requests query MongoDB Atlas over the network (~35 ms round-trip); HIT requests are served entirely from in-process memory in under 1 ms — roughly 55× faster.

---

## Scaling Analysis

**node-cache** is in-process memory. Each backend instance holds its own cache; invalidating on one instance does not affect the others. A shared external cache such as Redis would be needed for consistency across instances.

**EventEmitter** is in-process. An event emitted on one instance is not received by other instances. A distributed message broker (RabbitMQ, AWS SQS) would be needed to fan reminders out reliably.

**Slot-clash check** uses a pre-save query. Under a load balancer, two requests on different instances could pass the check simultaneously and both write, creating a double booking. A database-level atomic operation (MongoDB `findOneAndUpdate` with an upsert on a unique compound index, or a unique index on `{ doctorId, date, timeSlot }` with status filtering) would eliminate this race.

**Stateless architecture**: JWT authentication is stateless and works correctly across instances. All mutable state (appointments, doctors) lives in MongoDB Atlas, which is shared. Only in-process cache and event emitters need to move to shared infrastructure for a true multi-instance deployment.

---

## Testing

```bash
# Start backend
cd backend && node server.js

# Run seed
node scripts/seed.js

# Manual API tests via Postman or Thunder Client
# See evidence/ folder for screenshots
```

Key scenarios verified:
- Patient register / duplicate email 409 / role cannot be overridden
- Patient / Doctor / Admin login
- Booking 201 / double-book 409 / past date 400 / unavailable doctor 400
- Video fee = consultationFee × 0.80 rounded
- Status progression: booked→checked-in→in-consultation→completed
- Skipped / backward transitions return 400
- Cancel booked → 200; cancel non-booked → 400; cancel other patient's → 403
- X-Cache MISS on first GET, HIT on subsequent, MISS again after availability update
- POST /appointments returns before [REMINDER] done appears in console
- Patient cannot call doctor/status or doctor/availability endpoints (403)
- No token returns 401

---

## GitHub Repository

https://github.com/24aiml062/itue301-universityexam-24aiml062-batchC
