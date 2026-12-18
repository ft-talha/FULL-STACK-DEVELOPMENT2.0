# FixFlow - Campus Maintenance and Service Dispatch System

## Student Information
- Name: Muhammad Talha
- Roll Number: 241890
- Course: Full Stack Web Development
- University: Air University Islamabad
- Semester: Fall 2026

## Project Description
FixFlow is a NestJS and TypeScript backend application for managing campus maintenance requests. It supports requesters, technicians, and dispatchers with role-based access control.

## Technologies
- Node.js
- NestJS 12
- TypeScript
- JWT Authentication
- bcryptjs
- class-validator
- Vitest

## Installation

1. Install Node.js.
2. Open the project folder in VS Code.
3. Run:

npm install

## Configuration

Create a .env file in the project root:

JWT_SECRET=your_secret_key
PORT=3000

Use .env.example as a template.

## Run the Application

Development mode:

npm run start:dev

Build:

npm run build

## Seed Data

Run:

npm run seed

The seed command loads the initial data from seed-data.json.

## Testing

Run the tests:

npm test

Run end-to-end tests:

npm run test:e2e

## Demonstration Accounts

Dispatcher:
Email: dispatcher@fixflow.com
Password: Dispatch123

Technician:
Email: technician@fixflow.com
Password: Tech123456

Requester accounts can be registered using the registration endpoint.

## API Base URL

http://localhost:3000/api

## Main API Endpoints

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

## Sample Request Payload

Create a maintenance request:

{
  "title": "Projector not working",
  "description": "The projector is not displaying anything in the classroom.",
  "categoryId": 1,
  "building": "Block A",
  "room": "101",
  "priority": "HIGH"
}

## Authentication

Protected endpoints require a JWT access token.

Use the following header:

Authorization: Bearer YOUR_ACCESS_TOKEN

## Request Workflow

OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED

A requester can also cancel an OPEN request or reopen a RESOLVED request.

## Storage

The application currently uses in-memory storage through the FIXFLOW_STORE injection token.

Data is loaded through the seed command and resets when the application process restarts.

## Testing Evidence

Postman collection: postman/FixFlow-Collection.json

Postman environment: postman/FixFlow.postman_environment.json

Screenshots of API testing and architecture/lifecycle evidence are maintained separately.

## Architecture

The application uses NestJS modules, controllers, services, dependency injection, DTO validation, guards, middleware, and interceptors.

The storage provider is injected through the FIXFLOW_STORE token. A fake storage implementation is used in the service test.

## Concurrency Strategy

A Promise queue is used to make selected check-and-update operations indivisible within a single application process.

This approach does not provide distributed locking across multiple application instances.

## Known Limitations

- Data is stored in memory and is not persistent.
- The concurrency queue is limited to a single application process.
- Automated unit and end-to-end tests cover service/controller initialization and fake storage injection.

## Security

- Passwords are hashed using bcryptjs.
- JWT authentication protects private endpoints.
- Role-based authorization restricts access.
- Environment secrets must not be committed or submitted.
