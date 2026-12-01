# DOTO (PHP + SQLite / MySQL PWA Edition)

A minimalist, offline-capable Personal Work & Continuity OS built with pure **PHP 8.2**, **SQLite / MySQL**, and **Progressive Web App (PWA)** technology.

- **Zero Node.js / Composer / npm required** — pure PHP standard library (`PDO`) + zero build step.
- **Offline-First Mobile App (PWA)** — installable on iOS, Android, and desktop with Service Worker page/asset caching and an IndexedDB offline queue that automatically syncs changes when back online.
- **Zero-Config SQLite or Production MySQL** — runs automatically with local SQLite (`database/doto.sqlite`) if MySQL is not configured, or connects to MySQL 8+ in production.
- **Customizable Workspace Modules** — each user can toggle optional modules (Projects, Plan Tomorrow, Learning Roadmaps, Books & Readings, Analytics) on or off in **Profile & Settings**.
- **Account Management** — update display name, email address, and password directly in `profile.php`.

---

## Quick Start

### Option 1: Docker Compose (Recommended for Local & Production)

```bash
cp .env.example .env
# Edit .env with strong production passwords
docker compose up -d --build
```

Open `http://localhost:8080` (or your domain/reverse proxy). MySQL initializes automatically from `schema.sql`.

### Option 2: Standalone PHP + SQLite (Instant Zero-Config Setup)

Perfect for sharing a standalone copy or running on any machine with PHP 8.2+:

```bash
DB_DRIVER=sqlite php -S 0.0.0.0:8080
```

DOTO automatically creates `database/doto.sqlite` from `schema_sqlite.sql` on first request — no MySQL server needed.

### Option 3: Shared Hosting / Apache / cPanel

1. Upload the repository files to `public_html/` (or a subdomain document root).
2. Ensure `uploads/covers/` and `database/` are writable by the web server.
3. Visit `https://yourdomain.com/install.php` to initialize SQLite or MySQL tables and create your admin account (then delete `install.php` in production).

---

## Security

- PDO prepared statements with parameter binding across all queries.
- CSRF token verification on all state-changing POST actions.
- Protected `.htaccess` rules blocking direct HTTP access to `config.php`, `schema*.sql`, `.env*`, `Dockerfile`, and `database/*.sqlite`.
- Bcrypt/Argon password hashing (`password_hash` / `password_verify`) and HTTP-only session cookies.
