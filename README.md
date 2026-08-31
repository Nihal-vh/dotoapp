<div align="center">

# DOTO — Personal Work OS for Developers

**Never lose track of where you stopped.**

A minimalist, self-hostable personal work operating system designed to eliminate context loss across software projects, structured learning roadmaps, technical readings, and daily execution.

[![CI](https://github.com/your-username/doto/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/doto/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)](./docker-compose.yml)
[![PWA](https://img.shields.io/badge/PWA-Installable-purple.svg)](https://web.dev/progressive-web-apps/)

</div>

---

## 💡 The Core Problem: Context Loss

Developers constantly context-switch between:
- Multiple software codebases & client deliverables
- Deep learning subjects & multi-hour technical tutorials
- Architectural books, RFCs, and documentation
- Daily responsibilities & scheduled alarms

When returning to work after hours or days, answering **"Where was I?"** and **"What should I do right now?"** creates high cognitive friction. 

**DOTO solves this with zero-context-loss continuity.** Every time you pause or finish a session, DOTO captures where you stopped and automatically preserves your exact **NEXT ACTION** pointer so you can restart with zero friction.

---

## ⚡ Core Modules

### 1. 🚀 Projects & Session Continuity
- **Milestones & Tasks**: Organize high-level deliverables into clear, manageable units.
- **Session Logging**: When pausing or wrapping up, record:
  - *What did I work on?*
  - *What did I complete?*
  - *Where did I stop?*
  - *What is the NEXT EXACT ACTION?*
- **Automatic Resume Pointer**: The latest session automatically updates the project's **START HERE / NEXT ACTION** card, visible instantly from the dashboard.

### 2. 🎓 Learning Roadmaps & Timestamp Resumption
- **Structured Subjects**: Map out complex subjects (e.g. Distributed Systems, OS Kernels, Compilers).
- **Topics & Resources**: Attach YouTube videos, courses, documentation, articles, or custom materials.
- **Precision Timestamps**: Record video timestamps (e.g., `18:32 / 42:10`) and exact pause notes so you can jump right back into deep technical explanations.

### 3. 📖 Technical Readings & Page Tracking
- **Books, Papers & Docs**: Track physical books, PDFs, and articles.
- **Page & Progress Tracking**: Keep track of current chapter, page numbers (`p. 47 / 300`), and next reading target (e.g., `Read pages 48–60: Page Table Formats`).

### 4. 📋 Daily Todos & "Plan Tomorrow" Routine
- **Date-Based Task Engine**: Plan tasks for today, tomorrow, or any future date.
- **Plan Tomorrow Wizard**: A fast evening planning interface that pulls pending items and next actions directly from active projects, learning roadmaps, and reading lists into tomorrow's agenda.
- **Unfinished Task Control**: Overdue tasks never disappear silently—carry forward, reschedule, or skip with single-click batch actions.

### 5. ⏰ Reminders & Progressive Web App (PWA)
- **Standalone PWA**: Installable on iOS, Android, macOS, Windows, and Linux.
- **Web Push Alarms**: Set scheduled alarms and deadline reminders with customizable priorities.

---

## 🛠 Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, Server Components & Server Actions)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Authentication**: Credentials auth with [bcryptjs](https://github.com/dcodeIO/bcrypt.js) + [jose](https://github.com/panva/jose) (JWT HTTP-only cookies)
- **Icons**: [Lucide React](https://lucide.dev/)
- **PWA & Push**: Web Push & Service Workers
- **Deployment**: [Docker](https://www.docker.com/) & Docker Compose

---

## 🚀 Quick Start (Docker Compose)

The fastest way to self-host DOTO is using Docker Compose:

### 1. Clone & enter the repository
```bash
git clone https://github.com/your-username/doto.git
cd doto
```

### 2. Configure environment
```bash
cp .env.example .env
```
*(Optionally change `AUTH_SECRET` and database credentials in `.env`)*

### 3. Start the stack
```bash
docker compose up -d
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser. Register your account and start organizing!

---

## 💻 Manual / Local Development Setup

If you prefer running DOTO directly on your host machine:

### Prerequisites
- Node.js 20+
- PostgreSQL 14+ (or local PostgreSQL container)

### Steps

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure `.env`**:
   ```bash
   cp .env.example .env
   ```
   Set your PostgreSQL connection string in `DATABASE_URL`:
   ```env
   DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/doto?schema=public"
   DIRECT_URL="postgresql://postgres:postgrespassword@localhost:5432/doto?schema=public"
   AUTH_SECRET="change-this-to-a-secure-random-32-char-key"
   ```

3. **Initialize Database Schema**:
   ```bash
   npm run db:push
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

Visit [http://localhost:3000](http://localhost:3000).

---

## ⚙️ Environment Variables Reference

| Variable | Description | Required | Default / Example |
| :--- | :--- | :---: | :--- |
| `DATABASE_URL` | PostgreSQL connection URL | **Yes** | `postgresql://user:pass@host:5432/doto` |
| `DIRECT_URL` | Direct connection URL (for migrations/pooling) | Optional | Same as `DATABASE_URL` |
| `AUTH_SECRET` | 32+ char random key for session token encryption | **Yes** | Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Public base URL of the app | Optional | `http://localhost:3000` |
| `PORT` | HTTP port to listen on | Optional | `3000` |
| `NODE_ENV` | Runtime environment | Optional | `production` |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Public key for Web Push notifications | Optional | `""` |
| `VAPID_PRIVATE_KEY` | Private key for Web Push notifications | Optional | `""` |
| `VAPID_SUBJECT` | Contact mailto for VAPID push payload | Optional | `mailto:admin@example.com` |

---

## 🗄 Database Management

Prisma is configured with PostgreSQL:

```bash
# Push schema updates directly to the database
npm run db:push

# Generate Prisma Client
npm run db:generate

# Deploy production migrations
npm run db:migrate

# Open Prisma Studio web inspector
npx prisma studio
```

---

## 🚢 Deployment Options

DOTO is deployment-agnostic and can run on any platform supporting Node.js or Docker:

- **Docker / VPS**: Run with `docker-compose.yml` behind Caddy/Nginx reverse proxy.
- **Railway / Render / Fly.io**: Connect your Git repo and provide `DATABASE_URL` and `AUTH_SECRET`.
- **Vercel**: Deploy the Next.js app on Vercel connected to any standard PostgreSQL database (e.g., Neon, Supabase PostgreSQL, AWS RDS).

---

## 📱 Mobile & PWA Installation

DOTO is built mobile-first:
- **iOS Safari**: Tap the **Share** button $\rightarrow$ **Add to Home Screen**.
- **Android Chrome**: Tap the menu $\rightarrow$ **Install app**.
- **Desktop Chrome / Edge**: Click the **Install** icon in the URL address bar.

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md) before submitting Pull Requests.

---

## 📄 License

DOTO is open-source software licensed under the [MIT License](./LICENSE).
