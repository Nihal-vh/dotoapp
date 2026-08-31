# Contributing to DOTO

Thank you for your interest in contributing to DOTO! We welcome contributions from the community to help make DOTO the premier open-source personal work operating system for developers.

---

## 🧭 Philosophy & Guiding Principles

1. **"Never lose track of where you stopped"**: Every feature must reinforce context preservation and smooth resumption across projects, learning, readings, and tasks.
2. **Self-Hostable & Cloud-Agnostic**: We prioritize zero-vendor lock-in. The application must run cleanly on any standard PostgreSQL database with simple Docker Compose or Node.js runtime.
3. **Calm, Focused, Minimalist Aesthetics**: Maintain the dark/gray visual language (`#09090b`, zinc palettes, clean typography, fast interactions). Avoid clutter or corporate bloat.
4. **Fast & Accessible**: Keep bundle sizes small, perform server-side rendering where appropriate, and ensure accessibility with semantic HTML.

---

## 🛠 Local Development Setup

### Prerequisites
- **Node.js**: v20.x or higher
- **npm** or **pnpm**
- **PostgreSQL**: v14+ (or Docker)

### 1. Clone the repository
```bash
git clone https://github.com/Nihal-vh/dotoapp.git
cd doto
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
```
Update `DATABASE_URL` and generate an `AUTH_SECRET` if needed.

### 4. Setup Database
```bash
# Push Prisma schema to your PostgreSQL instance
npm run db:push

# (Optional) Run seed script
npm run db:seed
```

### 5. Start dev server
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Quality Checks

Before submitting a Pull Request, ensure all checks pass:

```bash
# 1. Typecheck
npm run typecheck

# 2. Linting
npm run lint

# 3. Production build test
npm run build
```

---

## 🔀 Pull Request Guidelines

1. **Branch Naming**:
   - `feat/feature-name` for new features
   - `fix/bug-description` for bug fixes
   - `docs/topic-name` for documentation updates
2. **Commit Messages**: Follow [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat(projects): add milestone reordering`
   - `fix(auth): handle expired session redirect`
   - `docs(readme): clarify docker compose environment`
3. **Self-Contained Changes**: Keep PRs focused on a single responsibility.
4. **No Hardcoded Secrets**: Ensure no API keys, private tokens, or deployment paths are included in code or commits.

---

## 📜 Code of Conduct

Please review and adhere to our [Code of Conduct](./CODE_OF_CONDUCT.md) to keep our community welcoming and constructive for everyone.
