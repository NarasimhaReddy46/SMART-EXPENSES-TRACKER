# Installation Guide

## Prerequisites

- Node.js 18 or newer
- MongoDB Community Server or MongoDB Atlas
- npm

## Environment Setup

Create `backend/.env` from `backend/.env.example`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ai_expense_tracker_pro
JWT_SECRET=use_a_long_random_secret_for_demo
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5000
PASSWORD_RESET_EXPIRES_MINUTES=15
```

## Commands

Install backend dependencies:

```bash
npm run install:all
```

Seed the database:

```bash
npm run seed
```

Run the server:

```bash
npm start
```

Run in development mode:

```bash
npm run dev
```

## Demo Account

The seed script creates:

- Email: `demo@expensepro.com`
- Password: `DemoPass123`

## Troubleshooting

- If MongoDB fails to connect, verify that the MongoDB service is running and `MONGO_URI` is correct.
- If charts or icons do not appear, check internet access because the frontend uses CDN resources.
- If authentication fails after changing `JWT_SECRET`, log in again to generate a new token.
