# EVENTRA – Event Ticket Booking System

A full-stack event ticket booking platform that allows users to explore events, search for events, book tickets, and manage their bookings. It also provides an organizer portal where administrators can create, update, delete, and manage events.

EVENTRA is developed as part of the Incubyte Event Ticket Booking System assessment.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Application Architecture](#application-architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Database Design](#database-design)
- [Authentication and Authorization](#authentication-and-authorization)
- [Booking Workflow](#booking-workflow)
- [Testing](#testing)
- [AI Usage and Development Process](#ai-usage-and-development-process)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Project Overview

EVENTRA is an event ticket booking application developed to provide a simple and user-friendly experience for both customers and event organizers.

Users can browse available events, search by event details, view event information, book tickets, and manage or cancel their bookings.

Administrators have access to an organizer portal where they can manage events, update event information, and add available seats.

The application uses a React-based frontend, a RESTful backend built with Node.js and Express, and MongoDB Atlas for persistent data storage.

## Features

### User Features

- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Browse available events.
- Search and filter events.
- View detailed event information.
- Book multiple tickets.
- View personal booking history.
- Cancel eligible bookings.
- View booking confirmation details.
- Featured events section.

### Admin Features

- Admin authentication and role-based access.
- Create new events.
- Update existing events.
- Delete events.
- Add seats to existing events.
- Manage event descriptions and featured status.
- Access protected organizer functionality.

### Backend Features

- RESTful API architecture.
- MongoDB Atlas integration.
- Input validation.
- Centralized error handling.
- JWT authentication middleware.
- Role-based authorization.
- Password hashing using bcrypt.
- Prevention of overbooking.
- Booking cancellation with seat restoration.
- Protection against duplicate cancellations.
- API rate limiting.
- Security headers and CORS configuration.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | User interface development |
| TypeScript | Type safety |
| Vite | Development server and build tool |
| Tailwind CSS | Styling |
| HTML5 | Application structure |
| CSS3 | Styling and layout |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| TypeScript | Backend development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Helmet | HTTP security headers |
| CORS | Cross-origin resource sharing |
| express-rate-limit | API rate limiting |
| Jest | Backend testing |

### Development Tools

- Visual Studio Code
- Git and GitHub
- Postman
- MongoDB Atlas
- Stitch
- Gemini
- ChatGPT

---

## Project Structure

```text
EVENTRA/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── eventController.ts
│   │   │   └── bookingController.ts
│   │   │
│   │   ├── middleware/
│   │   │   ├── authMiddleware.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── ...
│   │   │
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Event.ts
│   │   │   └── Booking.ts
│   │   │
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   ├── eventRoutes.ts
│   │   │   └── bookingRoutes.ts
│   │   │
│   │   ├── scripts/
│   │   │   └── createAdmin.ts
│   │   │
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── types.ts
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── prompts/
├── screenshots/
├── README.md
└── ...
```

*Note: The structure above represents the main application organization. Some files and folders have been omitted for readability.*

---

## Application Architecture

EVENTRA follows a client-server architecture.

1. The React frontend provides the user interface.
2. The frontend communicates with the backend through HTTP requests.
3. Express.js handles API routes and business logic.
4. Authentication middleware verifies JWT tokens and user permissions.
5. Mongoose communicates with MongoDB Atlas.
6. The backend returns structured JSON responses to the frontend.

```text
             USER
              |
              v
       REACT FRONTEND
              |
              v
        REST API REQUEST
              |
              v
       NODE.JS + EXPRESS
              |
       +------+------+
       |             |
       v             v
 AUTHENTICATION   BUSINESS LOGIC
       |             |
       +------+------+
              |
              v
        MONGODB ATLAS
              |
              v
       JSON API RESPONSE
              |
              v
       REACT FRONTEND
```

---

## Getting Started

Follow these instructions to run EVENTRA locally.

### Prerequisites

Install the following:

- Node.js (LTS recommended)
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Masoom-07/Eventra-Incubyte.git
```

Navigate to the project:

```bash
cd EVENTRA
```

### 2. Setup the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

Add the required environment variables using the configuration described below.

### 3. Run the Backend

Start the backend development server:

```bash
npm run dev
```

Build the TypeScript backend:

```bash
npm run build
```

Start the production server using the configured start script:

```bash
npm start
```

### 4. Setup the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The Vite development server will display the local frontend URL in the terminal.

---

## Environment Variables

### Backend Configuration

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_atlas_connection_string

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=your_configured_token_expiry

CLIENT_URL=http://localhost:5173
```

Use the exact environment variable names expected by your backend configuration. If your application uses additional variables, add them here as well.

**Important:**
- Never commit `.env` files.
- Never expose MongoDB credentials or JWT secrets.
- Use strong secrets in production.
- Configure the production frontend URL in the backend CORS settings.

### Frontend Configuration

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

For production, replace the URL with your deployed backend API URL.

---

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Authentication APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Authenticate user | Public |

### Event APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/events` | Retrieve events | Public |
| GET | `/events/search` | Search and filter events | Public |
| POST | `/events` | Create an event | Admin |
| PATCH | `/events/:id` | Update an event | Admin |
| DELETE | `/events/:id` | Delete an event | Admin |
| POST | `/events/:id/add-seats` | Add seats to an event | Admin |

### Booking APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/bookings` | Book event tickets | Authenticated |
| GET | `/bookings/my-bookings` | Retrieve user's bookings | Authenticated |
| PATCH | `/bookings/:id/cancel` | Cancel a booking | Booking owner |

All protected endpoints require a valid JWT token in the Authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

*The access permissions and endpoint paths should match the implemented backend routes.*

---

## Database Design

EVENTRA uses MongoDB Atlas for persistent data storage.

The application uses three main data models.

### User Model

Stores user account information.

Main fields:

- Name
- Email
- Password (hashed)
- Role
- Timestamps

### Event Model

Stores event information.

Main fields:

- Event code
- Event name
- Description
- Venue
- Category
- Date and time
- Ticket price
- Available seats
- Featured status
- Timestamps

### Booking Model

Stores ticket booking information.

Main fields:

- User reference
- Event reference
- Number of tickets
- Total price
- Booking date
- Booking status
- Timestamps

---

## Authentication and Authorization

EVENTRA implements JWT-based authentication.

- Users register with their account information.
- Passwords are hashed before being stored.
- Users log in using their registered credentials.
- The backend generates a JWT token after successful authentication.
- Protected routes validate the token.
- Admin-only routes additionally verify the user's role.

This ensures that normal users cannot access administrative event management operations.

---

## Booking Workflow

The booking process follows these steps:

1. The user selects an available event.
2. The user chooses the number of tickets.
3. The backend validates the booking request.
4. The backend checks event availability.
5. The booking is created and the available seat count is updated.
6. The booking details are stored in MongoDB.

### Booking Validation

The backend handles important booking conditions:

- Ticket quantity must be a positive integer.
- Requested tickets cannot exceed available seats.
- Past events cannot be booked.
- Users can access and cancel only their own bookings.
- A booking cannot be cancelled more than once.
- Eligible cancellations restore the corresponding seats.
- Booking price is stored at the time of booking.

Database transactions are used for booking and cancellation operations to maintain data consistency and prevent overselling.

---

## Testing

The backend uses Jest and TypeScript for automated testing.

The test suite covers areas such as:

- Application health checks.
- User model validation.
- Event model validation.
- Database configuration.
- Server behavior.
- API and business logic.

Run backend tests:

```bash
cd backend
npm test
```

Build the backend:

```bash
npm run build
```

---

## AI Usage and Development Process

AI tools were used as development assistance during the creation of EVENTRA. The application logic and final implementation decisions were handled by the developer.

### UI Design

Stitch was used to create the initial UI designs and visual layout for the application. The generated designs served as the reference for the frontend interface.

### Frontend Development

The frontend was developed using React, TypeScript, and Tailwind CSS.

Boilerplate and initial code generation assistance was taken from:

- Google Gemini
- ChatGPT

The generated code was reviewed, adapted, integrated, and modified to fit the application's requirements and backend API structure.

### Backend Development

The backend business logic and API implementation were written by the developer.

This included:

- Designing the backend structure.
- Implementing authentication and authorization.
- Creating MongoDB models.
- Developing REST API endpoints.
- Implementing event management operations.
- Implementing booking and cancellation logic.
- Handling validation and errors.
- Managing database operations and consistency.
- Writing and running backend tests.

AI tools were used as supporting resources where needed, but the backend application logic was implemented by the developer.

### Development Approach

The project was developed incrementally, with attention to functionality, API integration, testing, debugging, and code quality.





## Future Improvements

Potential improvements include:

- Online payment gateway integration.
- Email booking confirmations.
- Real QR-code ticket generation and verification.
- Improved booking analytics for administrators.
- Automated event reminder notifications.
- More comprehensive frontend and integration tests.
- Deployment monitoring and performance optimization.

---

## Author

**Masoom Raza**

B.Tech – Computer Science and Engineering  
KIET Group of Institutions, Ghaziabad

GitHub: [Masoom-07](https://github.com/Masoom-07)

Project Repository: [EVENTRA – Incubyte](https://github.com/Masoom-07/Eventra-Incubyte)

---

## License

This project was developed as part of the Incubyte Event Ticket Booking System assessment.