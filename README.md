# EventHive — Event & Ticket Booking Platform

EventHive is a RESTful backend application for managing events and ticket bookings. It supports attendee and organizer roles, JWT-based authentication, event management, booking management, and secure ticket cancellation.

## Live API

**Base URL:** https://a2-l2-psi.vercel.app

## Technologies Used

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- Neon Database
- JSON Web Token (JWT)
- bcrypt
- tsup

## Features

- User registration and login
- JWT-based authentication
- Role-based authorization (Attendee and Organizer)
- Create, read, update, and delete events
- Organizer ownership verification
- Event seat availability management
- Ticket booking and cancellation
- Transaction-based booking operations
- Centralized error handling
- Parameterized SQL queries

## API Endpoints

All endpoints are prefixed with `/api/v1`.

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/signup` | Public |
| POST | `/auth/login` | Public |

### Events

| Method | Endpoint | Access |
|---|---|---|
| POST | `/events` | Organizer |
| GET | `/events` | Public |
| GET | `/events/:id` | Public |
| PATCH | `/events/:id` | Event owner |
| DELETE | `/events/:id` | Event owner |

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | `/bookings` | Authenticated |
| GET | `/bookings` | Authenticated |
| PATCH | `/bookings/:id/cancel` | Booking owner |

## Authentication

Protected endpoints require a JWT token in the Authorization header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also accepts a raw JWT token if supported by the authentication middleware.

## Example Request Bodies

### Sign Up

`POST /api/v1/auth/signup`

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

Use `organizer` as the role when registering an organizer account.

### Login

`POST /api/v1/auth/login`

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Event

`POST /api/v1/events`

```json
{
  "title": "Tech Conference 2026",
  "description": "A technology conference",
  "category": "Technology",
  "date": "2026-12-20",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 500
}
```

### Create Booking

`POST /api/v1/bookings`

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

## Business Rules

- Only organizers can create events.
- Organizers can update or delete only their own events.
- Users cannot book their own events as organizers.
- Booking is allowed only for future events with sufficient available seats.
- Booking operations update seat availability.
- Events with confirmed bookings cannot be deleted.
- Users can view only their own bookings.
- Only booking owners can cancel their bookings.
- Cancelled bookings restore the available seats.
- A booking cannot be cancelled more than once.

## Response Format

Successful response:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd A2-L2
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Add your PostgreSQL connection string and JWT secret.

### 4. Run the development server

```bash
npm run dev
```

### 5. Build the project

```bash
npm run build
```

### 6. Start the production server

```bash
npm start
```

## Deployment

The backend is deployed on Vercel.

**Production URL:** https://a2-l2-psi.vercel.app

## Technical Interview Video

**JWT Authentication Flow** https://drive.google.com/file/d/1en0D_VyTExIylEkQyQ9A4ev19YCL7DIk/view?usp=sharing
**What is RBAC?** https://drive.google.com/file/d/1en0D_VyTExIylEkQyQ9A4ev19YCL7DIk/view?usp=sharing
## Author

**Name:** Abdus Sami Rahat

**GitHub:** https://github.com/asrahat

**LinkedIn:** https://www.linkedin.com/in/abdus-sami-rahat/
