# 07 — Deployment Guide

## Prerequisites
- Python 3.11+ (tested on Python 3.15)
- PostgreSQL 15+

## Local Setup & Run
1. **Create & activate virtual environment:**
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and set your PostgreSQL credentials and a strong `SECRET_KEY`:
   ```env
   DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/pawnest_db
   SECRET_KEY=replace-with-a-long-random-secret
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   APP_NAME=PawNest
   DEBUG=False
   ```
3. **Run database migrations & seed:**
   ```powershell
   alembic upgrade head
   python -m backend.seed
   ```
4. **Start the server:**
   ```powershell
   uvicorn backend.main:app --host 0.0.0.0 --port 8000
   ```

## Production Checklist
- Set `DEBUG=False` in `.env` (disables SQLAlchemy query echo).
- Generate a cryptographically strong `SECRET_KEY` (e.g., `python -c "import secrets; print(secrets.token_hex(32))"`).
- Restrict `allow_origins` in `backend/main.py` to your production domain(s).
- Change the default seeded admin password (`admin@pawnest.com`) immediately after first login.
- Run behind a reverse proxy (Nginx / Caddy / Render / Railway) with HTTPS enabled.
