# EventHive — Event Management & Ticket Booking API

EventHive is a RESTful backend API for managing events and booking tickets. It supports two types of users: attendees and organizers.

## Project Overview

EventHive allows organizers to create and manage events, while attendees can browse events, book tickets, and manage their bookings.

The application is built with Node.js, Express.js, TypeScript, and PostgreSQL using raw SQL queries.

## Features

- User registration and login
- JWT-based authentication
- Role-based authorization (Attendee and Organizer)
- Create, read, update, and delete events
- Search events by title and description
- Book event tickets
- View personal booking history
- Cancel confirmed bookings
- Automatic seat availability management
- Centralized error handling
- PostgreSQL transactions for booking operations

## Technologies Used

- Node.js
- Express.js 5
- TypeScript
- PostgreSQL
- pg (node-postgres)
- JSON Web Token (JWT)
- bcrypt
- Zod

## Project Structure

```text
src/
├── config/
├── database/
├── middleware/
├── modules/
│   ├── auth/
│   ├── event/
│   └── booking/
├── types/
├── utils/
├── app.ts
└── server.ts
```

## Installation

1. Clone the repository:

   ```bash
   git clone YOUR_GITHUB_REPOSITORY_URL
   ```

2. Navigate to the project directory:

   ```bash
   cd Event-Hive
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file and configure your environment variables.

5. Start the development server:

   ```bash
   npm run dev
   ```

   ## Database Setup

1. Make sure PostgreSQL is installed and running.

2. Open PostgreSQL terminal:

   ```bash
   psql -U postgres
   ```

3. Create the database:

   ```sql
   CREATE DATABASE eventhive_db;
   ```

4. Exit PostgreSQL:

   ```sql
   \q
   ```

5. Run the SQL files from the project root:

   ```bash
   psql -U postgres -d eventhive_db -f src/database/users.sql

   psql -U postgres -d eventhive_db -f src/database/events.sql

   psql -U postgres -d eventhive_db -f src/database/bookings.sql

   psql -U postgres -d eventhive_db -f src/database/triggers.sql
   ```

6. Configure your PostgreSQL connection string in `.env`.

## Environment Variables

Create a `.env` file with the following variables:

```env
PORT=5003
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

## API Base URL

```text
http://localhost:5003/api/v1
```

## User Roles

- **Attendee:** Browse events, book tickets, view booking history, and cancel bookings.
- **Organizer:** Create, update, and delete their own events.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a user |
| POST | `/auth/login` | Login a user |

### Events

| Method | Endpoint | Description |
|---|---|---|
| POST | `/events` | Create an event |
| GET | `/events` | Get all events |
| GET | `/events/:id` | Get event details |
| PATCH | `/events/:id` | Update an event |
| DELETE | `/events/:id` | Delete an event |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/bookings` | Create a booking |
| GET | `/bookings` | Get personal bookings |
| PATCH | `/bookings/:id/cancel` | Cancel a booking |

## Deployment

Live API URL: To be added.

## Interview Video

Interview video link: To be added.

## Author

Sohel Hossain