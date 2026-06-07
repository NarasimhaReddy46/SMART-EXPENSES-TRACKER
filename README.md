# AI Expense Tracker Pro

AI Expense Tracker Pro is a full-stack personal finance management system built with HTML, CSS, JavaScript, Node.js, Express, MongoDB, JWT authentication and Chart.js. It includes income and expense tracking, budgets, savings goals, reports, exports, notifications, profile management, and AI-like financial insights.

## Features

- JWT authentication with registration, login, logout, protected routes, forgot password and reset password
- Password hashing with bcrypt
- Expense and income CRUD with search, category, amount and payment-method filters
- Automatic expense categorization from descriptions such as `Swiggy Order Rs. 250`
- Monthly budgets with progress indicators and alerts
- Savings goals with target tracking and completion status
- Dashboard cards for income, expenses, balance, savings, budget usage and financial health score
- Chart.js line, bar and doughnut charts
- Daily, weekly, monthly and yearly reports
- PDF and CSV export
- Dark mode, light mode, responsive sidebar, glassmorphism UI, toasts and loading states
- Secure Express configuration with Helmet, rate limiting, input validation, XSS protection and MongoDB sanitization

## Quick Start

1. Install MongoDB and start it locally.
2. Copy `backend/.env.example` to `backend/.env`.
3. Update `MONGO_URI` and `JWT_SECRET` in `backend/.env`.
4. Install dependencies:

```bash
npm run install:all
```

5. Seed sample data:

```bash
npm run seed
```

6. Start the app:

```bash
npm start
```

7. Open `http://localhost:5000`.

Demo login after seeding:

- Email: `demo@expensepro.com`
- Password: `DemoPass123`

## Project Structure

```text
AI Expense Tracker Pro
├── backend
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── seed
│   ├── services
│   ├── utils
│   ├── validators
│   └── server.js
├── frontend
│   ├── css
│   ├── js
│   └── index.html
├── docs
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   └── INSTALLATION.md
└── README.md
```

## API Base URL

```text
http://localhost:5000/api
```

Add `Authorization: Bearer <token>` for protected routes.

## Notes

The frontend uses CDN links for Chart.js, Lucide icons and Google Fonts. For an offline college demo, download those assets locally and update the references in `frontend/index.html`.
