# FixFlow - Campus Maintenance and Service Dispatch System

## Project overview
FixFlow is a NestJS and TypeScript backend for managing campus maintenance requests. It supports requesters, technicians and dispatchers.

## Technologies
- NestJS
- TypeScript
- JWT authentication
- bcryptjs password hashing
- class-validator and class-transformer
- In-memory storage with custom FIXFLOW_STORE injection token

## Setup
1. Install dependencies:
   npm install

2. Create a .env file using .env.example.

3. Create seed data:
   npm run seed

4. Start development server:
   npm run start:dev

5. Build:
   npm run build

The API base URL is http://localhost:3000/api.

## Demo accounts
Dispatcher:
- Email: dispatcher@fixflow.com
- Password: Dispatch123

Technician:
- Email: technician@fixflow.com
- Password: Tech123456

Change demo passwords before using the project outside local testing.

## Main API routes

### Authentication
- POST /auth/register
- POST /auth/login

### Categories
- GET /categories
- POST /categories
- PATCH /categories/:id

### Requests
- POST /requests
- GET /requests
- GET /requests/my
- PATCH /requests/:id
- PATCH /requests/:id/cancel
- PATCH /requests/:id/assign
- PATCH /requests/:id/start
- PATCH /requests/:id/resolve
- PATCH /requests/:id/close
- PATCH /requests/:id/reopen
- POST /requests/:id/feedback

### Reports
- GET /reports/dashboard

Protected routes require:
Authorization: Bearer YOUR_ACCESS_TOKEN

## Architecture
The application is divided into Auth, Users, Categories, Requests, Reports and Storage modules.

The Auth module handles registration, login and JWT authentication. Guards check authentication and role permissions. DTOs validate incoming data through the global ValidationPipe.

The RequestsService contains the main business rules, including ownership checks, assignment eligibility, request limits and allowed status transitions. Status changes are recorded in history.

The StorageModule provides the FIXFLOW_STORE token. Services inject this token instead of directly depending on a storage implementation. This allows a different implementation to be supplied without changing business services.

RequestIdMiddleware creates a unique request ID and logs request method, path, status and duration. ResponseInterceptor wraps successful responses with success, data and requestId fields.

## Request lifecycle
OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED

Additional transitions:
- OPEN -> CANCELLED
- RESOLVED -> OPEN

CLOSED and CANCELLED are terminal states.

## Storage note
This assignment currently uses in-memory storage. Seed data is loaded from seed-data.json when the application starts. Requests and other runtime changes are not permanent and reset when the server restarts.

## Submission
Include source code, package.json, package-lock.json, configuration files, .env.example, seed data, README, API collection and evidence screenshots.

Do not include node_modules, dist, or real .env credentials.
