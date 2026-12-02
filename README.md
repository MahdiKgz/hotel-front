# Homa reservation frontend

Next.js interface for internal hotel and flight/train/bus reservations. Includes Persian date pickers, passenger review, server price confirmation, booking history, cancellations, and role-aware reservation panels. Payments and supplier ticket issuance are not included.

## Run locally

Use Node.js 24 and pnpm 10.26.1 for development and tests. The production Docker image runs Node.js 22.

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Run the backend separately. Configure `API_INTERNAL_URL` for the backend address; the frontend proxies `/api` and `/uploads` to it. `NEXT_PUBLIC_API_URL` defaults to `/api/v1` for the shared-origin deployment.

## Docker Compose and university presentation

Clone [hotel-back](https://github.com/MahdiKgz/hotel-back) beside this repository. The complete Compose bundle is maintained in `hotel-back/deploy`:

- [Installation, secrets, backups, and updates](https://github.com/MahdiKgz/hotel-back/blob/main/deploy/README.md)
- [Presentation seed, demo accounts, and scenarios](https://github.com/MahdiKgz/hotel-back/blob/main/deploy/PRESENTATION.md)

## Checks

```bash
pnpm test
pnpm exec tsc --noEmit
pnpm build
```

Production builds enforce TypeScript checks. The Persian-calendar build guard runs in the Docker build.
