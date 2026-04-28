# NexusPay Laravel API

Laravel 11 PHP REST API for the NexusPay payment gateway.

## Setup

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

## Deploy to cPanel

1. Upload contents of `laravel-api/` to your server
2. Point web root to `public/`
3. Set `.env` values
4. Run `php artisan migrate`

## Key Concepts

### Settlement Channels
Instead of "accounts", NexusPay uses **channels** — destinations where collected funds are settled.

| Type | Description |
|------|-------------|
| `till` | M-Pesa Buy Goods Till Number |
| `bank_account` | Bank account (any Kenyan bank) |

Each channel has a **Channel ID** (its database ID). Pass `channel_id` in your API call to route payment to a specific channel. If omitted, the default channel is used.

### Subscription
- **Plan**: Monthly — **$200 USD/month**
- Sandbox: Free, 2 test transactions
- Live mode requires an active subscription
