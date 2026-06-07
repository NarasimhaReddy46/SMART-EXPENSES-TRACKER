# Database Schema Explanation

## User

Stores account information and hashed passwords.

- `name`
- `email`
- `password`
- `profile.phone`
- `profile.occupation`
- `profile.monthlyIncomeTarget`
- `profile.avatar`
- `isActive`
- `lastLoginAt`

## Transaction

Stores both income and expense records.

- `user`
- `type`: `income` or `expense`
- `amount`
- `category`
- `date`
- `description`
- `paymentMethod`

Indexes support user-specific filtering by date, category and type.

## Budget

Stores monthly category limits.

- `user`
- `month`
- `year`
- `category`
- `limit`
- `alertAt`

A unique index prevents duplicate budgets for the same user, month, year and category.

## SavingsGoal

Stores financial goals.

- `user`
- `title`
- `targetAmount`
- `currentAmount`
- `targetDate`
- `status`

The status automatically becomes `completed` when `currentAmount` reaches `targetAmount`.

## Notification

Stores user-facing alerts.

- `user`
- `type`
- `title`
- `message`
- `read`

## PasswordResetToken

Stores hashed reset tokens with expiry.

- `user`
- `tokenHash`
- `expiresAt`
- `used`
