# Quickstart: Project Setup (Next.js 16.1.6)

## Initialization
Run the following command to initialize the project with the latest Next.js 16.1.6 folder structure:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --turbopack
```

## Database Setup
1. Configure `DATABASE_URL` in `.env`.
2. Push the schema to PostgreSQL:
   ```bash
   npx prisma db push
   ```

## Development
Run the development server:
```bash
npm run dev
```

## Admin Setup
Ensure at least one user is created with the "Admin" role via a manual database entry or seed script to access `/admin`.
