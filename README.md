# EventHive — Event Management & Ticket Booking API

EventHive is a RESTful backend API for managing events and booking tickets. It provides role-based access for attendees and organizers, secure authentication, event management, and booking operations.

## Project Overview

EventHive allows organizers to create and manage events, while attendees can browse events, book tickets, view their booking history, and cancel bookings.

The application is built with Node.js, Express.js, TypeScript, and PostgreSQL using parameterized raw SQL queries.

## Live Deployment

- **Backend API:** https://eventhive-backend-7n7r.onrender.com
- **API Base URL:** https://eventhive-backend-7n7r.onrender.com/api/v1
- **Backend Hosting:** Render
- **Database Hosting:** Neon PostgreSQL
- **GitHub Repository:** https://github.com/sohel13405/Event-Hive

## Features

- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- Role-based authorization (Attendee and Organizer)
- Create, read, update, and delete events
- Search events by title and description
- Book event tickets
- View personal booking history
- Cancel confirmed bookings
- Automatic seat availability management
- Automatic booking price calculation
- PostgreSQL transactions for booking operations
- Database constraints and relationships
- Centralized error handling
- Request validation with Zod

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| pg | PostgreSQL connection pool |
| bcrypt | Password hashing |
| jsonwebtoken | Authentication |
| Zod | Request validation |
| dotenv | Environment variables |

## Project Structure

```text
Event-Hive/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── database/
│   │   ├── users.sql
│   │   ├── events.sql
│   │   ├── bookings.sql
│   │   └── triggers.sql
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── types/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

Each feature module follows a layered architecture:

```text
Route → Controller → Service → Repository
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/sohel13405/Event-Hive.git
```

### 2. Navigate to the project directory

```bash
cd Event-Hive
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Use the `.env.example` file as a reference.

### 5. Start the development server

```bash
npm run dev
```

## Database Setup

This project uses PostgreSQL with the native `pg` package. No ORM is used.

### 1. Create the database

Open PostgreSQL and execute:

```sql
CREATE DATABASE eventhive_db;
```

### 2. Run the SQL files

From the project root, execute:

```bash
psql -U postgres -d eventhive_db -f src/database/users.sql

psql -U postgres -d eventhive_db -f src/database/events.sql

psql -U postgres -d eventhive_db -f src/database/bookings.sql

psql -U postgres -d eventhive_db -f src/database/triggers.sql
```

### 3. Configure the database connection

Add your PostgreSQL connection string to the `.env` file.

For production, the application uses a Neon PostgreSQL database.

## Environment Variables

Create a `.env` file with the following variables:

```env
PORT=5003
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

**Important:**

- Never commit your `.env` file.
- Never expose your database credentials or JWT secret.
- Use `.env.example` to show the required environment variable names without real credentials.
- Production environment variables are configured in Render.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with automatic restart |
| `npm run build` | Compile TypeScript into JavaScript |
| `npm start` | Start the compiled production server |

## User Roles and Permissions

| Role | Permissions |
|---|---|
| Attendee | Register, login, browse events, book tickets, view own bookings, and cancel own bookings |
| Organizer | All attendee permissions except booking their own events; create, update, and delete their own events |

## Authentication

The API uses JSON Web Tokens (JWT) for authentication.

After successful login, the client receives an authentication token.

For protected endpoints, include the token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also accepts a raw JWT token in the Authorization header.

### Authentication Rules

- Missing or invalid token returns `401 Unauthorized`.
- Expired token returns `401 Unauthorized`.
- Valid token with insufficient permissions returns `403 Forbidden`.
- Organizer-only event operations require the organizer role.
- Users can only manage their own resources.

---

# API Documentation

## Base URLs

**Production:**

```text
https://eventhive-backend-7n7r.onrender.com/api/v1
```

**Local Development:**

```text
http://localhost:5003/api/v1
```

## 1. Authentication Endpoints

### 1.1 User Registration

**Endpoint:**

```http
POST /auth/signup
```

**Access:** Public

**Request Body:**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "attendee"
}
```

The `role` field is optional and defaults to `attendee`. Accepted roles are `attendee` and `organizer`.

**Success Response: `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@example.com",
    "role": "attendee",
    "created_at": "2026-12-03T10:00:00.000Z",
    "updated_at": "2026-12-03T10:00:00.000Z"
  }
}
```

### 1.2 User Login

**Endpoint:**

```http
POST /auth/login
```

**Access:** Public

**Request Body:**

```json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

**Success Response:** `200 OK`

Returns the authenticated user's information and JWT token.

---

## 2. Event Endpoints

### 2.1 Create Event

**Endpoint:**

```http
POST /events
```

**Access:** Protected — Organizer only

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**

```json
{
  "title": "Technology Workshop",
  "description": "A workshop about modern web development.",
  "category": "Technology",
  "date": "2027-04-15T10:00:00",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 500
}
```

The organizer ID is taken from the authenticated user's JWT, not from the request body. Available seats are initialized from the total seats.

**Success Response:** `201 Created`

Returns the newly created event.

### 2.2 Get All Events

**Endpoint:**

```http
GET /events
```

**Access:** Public

Returns all available events, ordered by creation date.

**Optional Search:**

```http
GET /events?search=Technology
```

Searches event titles and descriptions using a case-insensitive partial match.

**Success Response:** `200 OK`

Returns an array of events. If no events are available, the response contains an empty array.

### 2.3 Get Single Event

**Endpoint:**

```http
GET /events/:id
```

**Access:** Public

**Example:**

```http
GET /events/4
```

**Success Response:** `200 OK`

Returns the event details, including organizer information.

### 2.4 Update Event

**Endpoint:**

```http
PATCH /events/:id
```

**Access:** Protected — Event owner (Organizer) only

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**

```json
{
  "title": "Updated Technology Workshop",
  "description": "Updated event description."
}
```

Supported fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

Only the fields included in the request body are updated.

When total seats are changed, the application must preserve the number of already confirmed tickets.

**Success Response:** `200 OK`

Returns the updated event.

### 2.5 Delete Event

**Endpoint:**

```http
DELETE /events/:id
```

**Access:** Protected — Event owner (Organizer) only

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Example:**

```http
DELETE /events/4
```

An event with confirmed bookings cannot be deleted.

**Success Response:** `200 OK`

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

---

## 3. Booking Endpoints

### 3.1 Book Event Tickets

**Endpoint:**

```http
POST /bookings
```

**Access:** Protected — Attendee or Organizer

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Business Rules:**

- The event must exist.
- Users cannot book their own events.
- The event date must not have passed.
- Requested tickets must not exceed available seats.
- Total price is calculated automatically.
- Available seats are reduced after a successful booking.

**Success Response:** `201 Created`

Returns the booking information, including the booking ID, event ID, attendee ID, ticket quantity, total price, and booking status.

### 3.2 Get User Bookings

**Endpoint:**

```http
GET /bookings
```

**Access:** Protected — Any authenticated user

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Returns only the authenticated user's bookings, newest first.

**Success Response:** `200 OK`

Returns an array of bookings with related event information.

If the user has no bookings, the response contains an empty array.

### 3.3 Cancel Booking

**Endpoint:**

```http
PATCH /bookings/:id/cancel
```

**Access:** Protected — Booking owner only

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Example:**

```http
PATCH /bookings/1/cancel
```

**Business Rules:**

- The booking must exist.
- Only the booking owner can cancel it.
- An already cancelled booking cannot be cancelled again.
- A booking cannot be cancelled after the event has passed.
- The booking status changes to `cancelled`.
- Cancelled tickets are restored to the event's available seats.

**Success Response:** `200 OK`

Returns the updated booking with its `cancelled` status.

---

## Response Structure

### Success Response

All successful responses follow this general structure:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

The `errors` property is optional.

## HTTP Status Codes

| Status Code | Description |
|---|---|
| `200 OK` | Request completed successfully |
| `201 Created` | Resource created successfully |
| `400 Bad Request` | Invalid input or business rule violation |
| `401 Unauthorized` | Missing, invalid, or expired token |
| `403 Forbidden` | Insufficient permissions |
| `404 Not Found` | Requested resource does not exist |
| `409 Conflict` | Duplicate or conflicting operation |
| `500 Internal Server Error` | Unexpected server error |

---

## Deployment

The backend is deployed on **Render**, and the production PostgreSQL database is hosted on **Neon**.

**Live Backend URL:**

https://eventhive-backend-7n7r.onrender.com

**Production API Base URL:**

https://eventhive-backend-7n7r.onrender.com/api/v1

Production environment variables are configured through the Render dashboard. Database credentials and JWT secrets are not stored in the public repository.

## Technical Interview Video

**Interview Video Link:**

Add your public Google Drive or YouTube (Unlisted) interview video link here before submission.

The video should answer any two technical interview questions from the assignment.

## Author

**Sohel Hossain**

GitHub: https://github.com/sohel13405

---

## License

This project was developed as part of a backend development assignment.