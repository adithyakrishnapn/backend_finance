# Finance Dashboard Backend

A Node.js and Express backend for managing financial records, user roles, and dashboard summaries.

## Stack

- Node.js
- Express
- MongoDB Atlas or MongoDB compatible URI
- Mongoose
- JWT authentication

## Why MongoDB

MongoDB is a good fit for this assignment because the records are document shaped, the dashboard summaries can be built with aggregation, and the schema can evolve without a lot of friction. If the product later becomes heavily relational or reporting-heavy, a SQL database would also be reasonable.

## Features

- User creation and role assignment
- Active/inactive user status
- JWT-based authentication
- Role-based access control
- Financial transaction CRUD
- Filtered transaction listing with pagination
- Dashboard summary API with totals, category breakdowns, and trends
- Soft delete for transactions
- Validation and centralized error handling

## Roles

- `viewer`: dashboard access only
- `analyst`: dashboard and transaction read access
- `admin`: full access to users and transactions

## Setup

1. Install dependencies.
2. Copy `.env.example` to `.env` and fill in the values.
3. Start MongoDB Atlas or another MongoDB instance.
4. Seed the first admin user.
5. Run the server.

```bash
npm install
npm run seed:admin
npm run dev
```

## Environment Variables

- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `BCRYPT_SALT_ROUNDS`
- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## API Overview

Base path: `/api`

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Users

- `POST /api/users`
- `GET /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id`
- `DELETE /api/users/:id`

### Transactions

- `POST /api/transactions`
- `GET /api/transactions`
- `GET /api/transactions/:id`
- `PATCH /api/transactions/:id`
- `DELETE /api/transactions/:id`

### Dashboard

- `GET /api/dashboard/summary`

### Health

- `GET /api/health`

## Notes

- The first admin can be created with `npm run seed:admin`.
- `viewer` users cannot create or modify records.
- `analyst` users can read records and dashboard summaries.
- `admin` users can manage users and financial records.
