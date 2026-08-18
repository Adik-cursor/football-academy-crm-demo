# Football Academy CRM — Public Demo

Static **demo-only** frontend for Football Academy CRM.

- No backend
- No PostgreSQL
- No real authentication
- Synthetic mock data only

## Live demo

https://adik-cursor.github.io/football-academy-crm-demo/

## How to use

1. Open the site
2. Choose a role: Platform Admin / Owner / Coach / Parent
3. Browse the UI with demo data

## Local preview

Serve this folder with any static server, for example:

```bash
npx --yes serve -l 5173 .
```

Then open `http://localhost:5173/`

## Security

This repository intentionally excludes:

- `backend/`
- `database/`
- `.env`
- production credentials
- Prisma migrations
- dumps / backups

The main product repository `Adik-cursor/football-academy-crm` remains private and is not published here.
