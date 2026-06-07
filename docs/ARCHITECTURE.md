# Project Architecture

```text
Browser
  |
  | HTML/CSS/JavaScript, Chart.js, Lucide icons
  v
Frontend SPA
  |
  | REST API with JWT Bearer token
  v
Express Server
  |
  ├── Routes
  ├── Controllers
  ├── Validators
  ├── Auth and Error Middleware
  ├── AI and Analytics Services
  └── Export Services
        |
        v
MongoDB
  |
  ├── Users
  ├── Transactions
  ├── Budgets
  ├── Savings Goals
  ├── Notifications
  └── Password Reset Tokens
```

## Backend Flow

1. A request reaches an Express route.
2. Protected routes verify the JWT in `authMiddleware`.
3. Validators reject invalid input using `express-validator`.
4. Controllers perform CRUD actions and call services.
5. Services calculate categorization, summaries, trends, budget usage and exports.
6. Mongoose models persist data in MongoDB.
7. Standardized error middleware returns safe API errors.

## Frontend Flow

1. Login or registration stores a JWT in `localStorage`.
2. API calls attach `Authorization: Bearer <token>`.
3. Views are rendered as a single-page app.
4. Chart.js visualizes trends, category splits and reports.
5. Toasts, loading overlays and responsive navigation provide polished feedback.
