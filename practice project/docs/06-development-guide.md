# 06 — Development Guide

## Prerequisites
- Python 3.10+
- PostgreSQL 14+

## Initial Setup (Phase 1)
1. Navigate to the project folder:
   ```powershell
   cd "D:\FDE\FDE - TAsks\Crochet-bags-sweaters\Practice Project\pawnest"
   ```
2. Create and activate the virtual environment:
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```
3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env` and update `DATABASE_URL` with your PostgreSQL credentials.

## Environment Variables
| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string for `pawnest_db` |
| `SECRET_KEY` | Secret key used to sign JWT tokens |
| `ALGORITHM` | JWT signing algorithm (`HS256`) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration time in minutes |
| `APP_NAME` | Application display name (`PawNest`) |
| `DEBUG` | Enable debug mode (`True` for local dev) |

*(Commands for Alembic, seeding, running the server, testing, and troubleshooting will be added as each phase is completed.)*
