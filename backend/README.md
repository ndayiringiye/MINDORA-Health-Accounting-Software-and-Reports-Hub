# MINDORA Health Accounting Backend

NestJS 11, PostgreSQL 16, Prisma 6. Needs Node.js 20 or newer.

## Run it

```bash
npm ci
cp .env.example .env      # set your own database password
docker compose up -d      # or use a local PostgreSQL with the same user and database
npx prisma generate
npm run start:dev
```

If you change the password, change it in `.env` and `docker-compose.yml`.

Check: http://localhost:3000/api/v1/health returns `{"status":"ok","database":"up"}`.

Test (database must be running): `npm run test:e2e`

The schema has no tables yet. Run `npx prisma migrate dev` once you add the first models.
