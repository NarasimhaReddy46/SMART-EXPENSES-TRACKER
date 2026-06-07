# API Documentation

Base URL: `/api`

Protected endpoints require:

```http
Authorization: Bearer <jwt-token>
```

## Authentication

`POST /auth/register`

```json
{ "name": "Demo Student", "email": "demo@example.com", "password": "DemoPass123" }
```

`POST /auth/login`

```json
{ "email": "demo@example.com", "password": "DemoPass123" }
```

`GET /auth/me`

Returns the authenticated user.

`POST /auth/forgot-password`

```json
{ "email": "demo@example.com" }
```

`POST /auth/reset-password`

```json
{ "token": "reset-token", "password": "NewPass123" }
```

## Transactions

`GET /transactions`

Query filters:

- `type`
- `category`
- `paymentMethod`
- `search`
- `minAmount`
- `maxAmount`
- `startDate`
- `endDate`
- `sort`

`POST /transactions`

```json
{
  "type": "expense",
  "amount": 250,
  "date": "2026-06-07",
  "description": "Swiggy Order Rs. 250",
  "paymentMethod": "UPI"
}
```

`PUT /transactions/:id`

Updates a transaction.

`DELETE /transactions/:id`

Deletes a transaction.

`GET /transactions/categories`

Returns supported income and expense categories.

## Budgets

`GET /budgets?month=6&year=2026`

`POST /budgets`

```json
{ "month": 6, "year": 2026, "category": "Food", "limit": 6000, "alertAt": 80 }
```

`PUT /budgets/:id`

`DELETE /budgets/:id`

## Savings Goals

`GET /goals`

`POST /goals`

```json
{ "title": "Emergency Fund", "targetAmount": 100000, "currentAmount": 25000, "targetDate": "2026-12-31" }
```

`PUT /goals/:id`

`DELETE /goals/:id`

## Dashboard

`GET /dashboard?month=6&year=2026`

Returns totals, category charts, income trends, expense trends, budget usage, goals, smart insights and monthly summary.

## Reports

`GET /reports?period=monthly`

Supported periods:

- `daily`
- `weekly`
- `monthly`
- `yearly`

`GET /reports/export/pdf?period=monthly`

`GET /reports/export/csv?period=monthly`

## Profile

`PUT /profile`

```json
{ "name": "Demo Student", "phone": "9999999999", "occupation": "Student", "monthlyIncomeTarget": 50000, "avatar": "data:image/png;base64,..." }
```

`PUT /profile/password`

```json
{ "currentPassword": "DemoPass123", "newPassword": "BetterPass123" }
```

## Notifications

`GET /notifications`

`PUT /notifications/read`
