# EVENTRA – Event Ticket Booking System

A full-stack Event Ticket Booking System developed as part of the Incubyte TDD Kata assessment. EVENTRA allows users to discover upcoming events, book tickets, manage their bookings and cancel eligible reservations. Administrators can manage events and ticket availability through a dedicated interface.

**Live Application:** https://eventra-incubyte.vercel.app/

**Backend API:** https://eventra-incubyte.onrender.com

**GitHub Repository:** https://github.com/Masoom-07/Eventra-Incubyte

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Business Rules](#business-rules)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running Tests](#running-tests)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Security](#security)
- [My AI Usage](#my-ai-usage)
- [Future Improvements](#future-improvements)

---

## Project Overview

EVENTRA is a full-stack web application designed to simplify event discovery and ticket booking.

Users can browse upcoming events, search and filter events, select ticket quantities, book tickets and manage their reservations. The application also provides administrator functionality for managing events, updating event information and increasing seat availability.

The backend is designed around RESTful APIs, MongoDB persistence, JWT authentication and role-based access control.

A major focus of the project is maintaining booking consistency, preventing ticket overselling and ensuring that booking and cancellation operations follow the defined business rules.

## Key Features

### User Features

- User registration and login.
- JWT-based authentication.
- Browse upcoming events.
- Search events by name, venue and category.
- Filter events by date and price range.
- View event information and ticket prices.
- Book multiple tickets.
- View personal booking history.
- Cancel eligible bookings.
- View booking status and ticket information.

### Administrator Features

- Administrator authentication and authorization.
- Create new events.
- Update existing event details.
- Delete events.
- Add seats to existing events.
- Manage event information and availability.

### Backend Features

- RESTful API architecture.
- MongoDB Atlas database integration.
- Mongoose models and validation.
- JWT authentication and role-based authorization.
- Password hashing with bcrypt.
- Request validation using Zod.
- MongoDB transactions for booking operations.
- Atomic seat availability updates.
- Centralized error handling.
- API rate limiting.
- Automated testing with Jest and Supertest.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive design |
| Vite | Development and build tooling |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Backend development |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modeling |
| Zod | Request validation |
| JWT | Authentication |
| bcrypt | Password hashing |
| Helmet | HTTP security headers |

### Testing and Tools

| Tool | Purpose |
|---|---|
| Jest | Automated testing |
| Supertest | HTTP API testing |
| MongoDB Memory Server | Isolated database testing |
| MongoMemoryReplSet | Transaction-based testing |
| Git | Version control |
| GitHub | Source code hosting |
| Postman | API testing |
| Stitch | UI design exploration |
| ChatGPT and Gemini | AI-assisted development support |

---

## Project Architecture

EVENTRA follows a client-server architecture.

The React frontend communicates with the Express backend through HTTP requests and JSON responses. The backend processes requests through routes, middleware and controllers before interacting with MongoDB through Mongoose.

```text
                 EVENTRA
                    |
          +---------+---------+
          |                   |
     React Frontend       Express Backend
          |                   |
     API Requests        REST API Routes
                              |
                       Authentication
                         Middleware
                              |
                         Controllers
                              |
                           Models
                              |
                        Mongoose ODM
                              |
                       MongoDB Atlas
```

### Backend Structure

The backend is organized into separate modules to maintain readability and separation of responsibilities.

```text
backend/
│
├── src/
│   ├── config/
│   │   └── database.ts
│   │
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── eventController.ts
│   │   └── bookingController.ts
│   │
│   ├── middleware/
│   │   ├── authMiddleware.ts
│   │   ├── authorizeRoles.ts
│   │   ├── authRateLimiter.ts
│   │   └── errorHandler.ts
│   │
│   ├── models/
│   │   ├── User.ts
│   │   ├── Event.ts
│   │   └── Booking.ts
│   │
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── eventRoutes.ts
│   │   └── bookingRoutes.ts
│   │
│   ├── scripts/
│   │   └── createAdmin.ts
│   │
│   ├── app.ts
│   └── server.ts
│
├── tests/
├── package.json
└── tsconfig.json
```

The frontend is maintained separately in the `frontend/` directory.

---

## Database Design

EVENTRA uses MongoDB Atlas with three primary collections.

### 1. User

Stores registered user information.

- name
- email
- passwordHash
- role

The role can be `user` or `admin`. New public registrations receive the default user role.

### 2. Event

Stores event information.

- eventCode
- name
- venue
- category
- date
- ticketPrice
- seatsAvailable
- description
- isFeatured

Event codes are unique.

### 3. Booking

Stores ticket booking information.

- user
- event
- tickets
- totalPrice
- bookedAt
- status

The booking status can be `confirmed` or `cancelled`.

The total price is stored at the time of booking to preserve the original transaction amount even if an event's ticket price changes later.

---

## API Documentation

Base URL:

```text
https://eventra-incubyte.onrender.com/api
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |

### Event APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/events` | Public | Get upcoming events |
| GET | `/events/search` | Public | Search and filter events |
| POST | `/events` | Admin | Create an event |
| PUT | `/events/:id` | Admin | Update an event |
| DELETE | `/events/:id` | Admin | Delete an event |
| POST | `/events/:id/add-seats` | Admin | Add seats to an event |

### Booking APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/events/:id/book` | Authenticated | Book event tickets |
| GET | `/bookings/me` | Authenticated | Get the logged-in user's bookings |
| POST | `/bookings/:id/cancel` | Authenticated | Cancel a booking |

Protected endpoints require a valid JWT access token.

---

## Business Rules

The application implements the following booking rules:

1. Every event must have a unique event code.
2. Ticket quantity must be a positive whole number.
3. Users cannot book more tickets than the available seats.
4. Events that have already started cannot be booked.
5. Every successful booking stores the user, event, ticket quantity, total price, booking timestamp and booking status.
6. The booking total price is calculated using the ticket price at the time of booking.
7. Only the user who created a booking can cancel it.
8. Bookings can only be cancelled before the event starts.
9. A booking cannot be cancelled more than once.
10. Cancelled tickets are returned to the event's available seat count.

### Preventing Overselling

Booking operations use MongoDB transactions and conditional atomic updates.

The available seat count is checked and decremented as part of the booking operation. The booking record and seat update are coordinated in a transaction to maintain database consistency.

This helps prevent multiple simultaneous booking requests from selling more tickets than are available.

---

## Getting Started

Follow these steps to run EVENTRA locally.

### Prerequisites

Install the following:

- Node.js
- npm
- Git
- MongoDB Atlas account or a compatible MongoDB deployment

### 1. Clone the Repository

```bash
git clone https://github.com/Masoom-07/Eventra-Incubyte.git
```

Navigate to the project directory:

```bash
cd Eventra-Incubyte
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend directory and configure the required environment variables.

### 3. Configure the Database

Create a MongoDB Atlas cluster and configure your database connection string.

Set the database connection string in your backend environment configuration.

### 4. Start the Backend

Run the development server:

```bash
npm run dev
```

The backend will start on the configured port.

### 5. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory.

Configure the backend API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

## Environment Configuration

### Backend Environment Variables

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d

CLIENT_URL=http://localhost:5173

ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_admin_password
```

### Frontend Environment Variables

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

**Important:** Never commit `.env` files, database credentials, JWT secrets or passwords to GitHub. Keep production credentials in your hosting provider's environment variable settings.

---

## Running Tests

The backend uses Jest, Supertest and MongoDB Memory Server for automated testing.

Navigate to the backend directory:

```bash
cd backend
```

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run test coverage:

```bash
npm run test:coverage
```

Build the backend:

```bash
npm run build
```

### Testing Areas

The test suite covers:

- User model validation.
- Event model validation.
- Booking model validation.
- User registration and login.
- JWT authentication.
- Role-based authorization.
- Database connection.
- Server startup.
- Event creation, updating and deletion.
- Event search and filtering.
- Adding seats.
- Booking creation.
- Booking cancellation.
- User booking history.
- Invalid input handling.
- Concurrent booking scenarios.

The booking tests also exercise transaction-based behaviour to verify that concurrent booking requests do not oversell available seats.

Test results should be taken from the latest actual test execution.

---

## Screenshots

The `screenshots/` directory contains screenshots of the EVENTRA application.

## Deployment

The application is deployed using separate hosting services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

### Live Links

- Frontend: https://eventra-incubyte.vercel.app/
- Backend: https://eventra-incubyte.onrender.com
- Health endpoint: https://eventra-incubyte.onrender.com/api/health

The frontend communicates with the deployed backend using the production API URL configured through environment variables.

---

## Security

The backend incorporates several security measures:

- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Zod request validation.
- Helmet security headers.
- CORS configuration.
- API rate limiting.
- Authentication-specific rate limiting.
- Centralized error handling.
- Environment-based configuration.

---

## My AI Usage

AI tools were used as supporting resources during the development of EVENTRA.

### Tools Used

**ChatGPT**

Used for technical discussions, backend architecture guidance, debugging, testing suggestions, code review and documentation assistance.

**Google Gemini**

Used for frontend development assistance, exploring implementation approaches and development guidance.

**Stitch**

Used to explore and create the frontend user interface design.

### How AI Was Used

AI tools supported different stages of the project:

- Exploring UI design ideas and frontend layouts.
- Understanding backend architecture and API design.
- Discussing database schema design.
- Troubleshooting implementation errors.
- Exploring testing scenarios and edge cases.
- Reviewing code structure and security considerations.
- Preparing technical documentation.

The frontend starter code was AI-assisted and subsequently integrated and adapted during development. The backend business logic was implemented by me, with AI used as a supporting resource for technical guidance and troubleshooting.

### My Reflection

Using AI tools helped me explore different technical approaches, troubleshoot problems and improve my development workflow.

However, AI-generated suggestions were not accepted blindly. I reviewed and adapted the relevant suggestions, worked through implementation issues and used testing to verify application behaviour.

This experience helped me understand how to use AI as a development assistant while remaining responsible for understanding the application's architecture, implementation and functionality.

Original AI conversation histories and available share links are maintained in the `prompts/` directory.

---

## Future Improvements

Possible improvements for future versions include:

- Persistent and secure user sessions.
- Real QR-code generation and ticket verification.
- Email booking confirmations.
- Online payment gateway integration.
- Advanced event recommendations.
- Improved booking analytics for administrators.
- Additional automated edge-case and concurrency tests.

---

## Author

**Masoom Raza**

B.Tech – Computer Science and Engineering

GitHub: https://github.com/Masoom-07

---

## License

This project was developed as part of the Incubyte Event Ticket Booking System assessment.
