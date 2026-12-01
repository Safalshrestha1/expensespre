# ExpenseFlow

## Frontend

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 5180 --strictPort
```

- Tokens: `tailwind.config.js` + CSS variables in `src/index.css` (light and dark).
- UI kit: `src/components/ui/index.jsx`
- Shell: `src/components/layout/` (`DashboardLayout` wraps every route via `<Outlet />`).
- Add a page: create it, add a `<Route>` inside `DashboardLayout` in `App.jsx`, and a nav entry in `layout/nav.js`.

Open the frontend at `http://127.0.0.1:5180`. The explicit port avoids colliding with other Vite projects. The frontend connects to the Django API on port `8000` using the same host as the page by default, keeping development session cookies same-site. Override it with `VITE_API_BASE_URL` when the API runs elsewhere (see `.env.example`).

## Python backend

The backend is Django REST Framework with SQLite and cookie-based sessions. On Windows, run from a separate terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py test
python manage.py runserver
```

In development, the API allows Vite on the default port `5173` and alternate local ports `5174` and `5180`. Configure `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, and `CORS_ALLOWED_ORIGINS` in the environment before deployment. The built-in development secret must not be used in production.

API endpoints include:

- `POST /api/auth/signup/`, `POST /api/auth/login/`, `POST /api/auth/logout/`, `GET/PATCH /api/auth/me/`
- `GET/POST /api/transactions/`, `GET/PATCH/DELETE /api/transactions/{id}/`
- `GET/POST /api/budgets/`, `GET/PATCH/DELETE /api/budgets/{id}/`
- `GET/POST /api/goals/`, `POST /api/goals/{id}/contributions/`
- `GET/PATCH /api/preferences/`, `GET /api/analytics/summary/`
- `POST /api/predictions/expenses/` (statistical baseline, not an ML model)
- `POST /api/support/requests/` (saved for staff review; email delivery is not configured)

Session-authenticated writes use CSRF protection. Passwords are hashed by Django and are never stored in frontend storage.
