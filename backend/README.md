## ABN Backend (PostgreSQL)

### Prerequisites
- A running PostgreSQL server on `localhost:5432`
- `psql` available in terminal

### Configure environment
Copy the example file:

```bash
copy .env.example .env
```

Edit `DATABASE_URL` in `.env` if your username/password differs.

### Create database + user (run once)
Run this in **psql** as a superuser (commonly `postgres`):

```sql
CREATE USER abn WITH PASSWORD 'abn_password';
CREATE DATABASE abn OWNER abn;
GRANT ALL PRIVILEGES ON DATABASE abn TO abn;
```

If your `postgres` user requires a password, you can run:

```bash
set PGPASSWORD=your_postgres_password
psql -h localhost -U postgres -d postgres
```

### Seed and run

```bash
npm run seed
npm run dev
```

Backend runs at `http://localhost:8787`.
