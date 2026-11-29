# SaldApp

> Leer en español: [README.es.md](README.es.md)

### [Try the live demo →](https://saldapp-eight.vercel.app/)

Nothing to install or sign up for. It runs in demo mode: no server behind it, fictional data, and your changes stay in your browser. The interface is in Spanish.

Full-stack web app for **splitting group expenses**. Create a group, add members and expenses, and SaldApp computes each member's balance and the payments that settle every debt in **few transfers**.

This monorepo contains both halves of the project, with the full commit history of each one preserved:

| Folder | What it is | Stack |
|---|---|---|
| [`backend/`](backend) | REST API, domain logic and persistence | Java 21, Spring Boot, JPA, PostgreSQL, Maven |
| [`frontend/`](frontend) | Single-page web client | React 19, Vite, React Router 7, Tailwind CSS 4 |

## How it works

The interface is in Spanish. All data in the screenshots is fictional.

### 1. Pick a group

The home screen lists every group, newest first and 10 per page, with its state (**Abierto** open, **Cerrado** closed), number of members, total spent and start date.

<p>
  <img src="frontend/docs/screenshots/home.png" width="800" alt="Home screen: paginated list of groups next to the forms to create a group or open one by id">
</p>

### 2. Create a group

Give it a name, a currency and a start date; the description is optional.

<p>
  <img src="frontend/docs/screenshots/create-group.png" width="360" alt="Form to create a group, filled in">
</p>

### 3. Add the people and what each one paid

Both windows stay open after saving and confirm what was added, so a whole group and its expenses can be entered in one go.

<p>
  <img src="frontend/docs/screenshots/add-integrant.png" width="400" alt="Window to add a member, confirming the previous one">
  <img src="frontend/docs/screenshots/add-expense.png" width="400" alt="Window to add an expense: who paid, description, amount and date">
</p>

### 4. See who owes whom

The group page shows the total, the share per person and each member's balance (**Recibe** is owed money, **Debe** owes it). **Cómo saldar las cuentas** lists the payments that settle every debt. **Ver gastos** opens what a member paid, ready to edit or delete.

<p>
  <img src="frontend/docs/screenshots/open-group.png" width="800" alt="Open group with balances, suggested payments and the expenses of one member">
</p>

### 5. Close the group

Closing asks for confirmation. From then on the group is read-only and keeps its final settlement.

<p>
  <img src="frontend/docs/screenshots/close-group.png" width="400" alt="Confirmation window before closing a group">
</p>
<p>
  <img src="frontend/docs/screenshots/closed-group.png" width="800" alt="Closed group in read-only mode with the final settlement">
</p>

### On a phone

<p>
  <img src="frontend/docs/screenshots/mobile-home.png" width="270" alt="Home screen on a phone">
  <img src="frontend/docs/screenshots/mobile-group.png" width="270" alt="Balances of a group on a phone">
</p>

## Features

| Area | What you can do |
|---|---|
| Groups | Browse them all (10 per page), create, edit name, description and currency, and close them. 16 currency symbols to choose from |
| Members | Add, rename and remove. Someone with expenses cannot be removed |
| Expenses | Add, edit and delete; review them per member |
| Balances | Updated after every change. The total is split evenly, leftover cents are handed out one by one, and balances always add up to zero |
| Settlement | Who pays whom and how much, in few transfers |
| Usability | Responsive layout, field-by-field validation, confirmation before destructive actions, loading and error states |
| API | REST API with consistent error responses and interactive docs (Swagger UI) |
| Demo mode | The web app can run without a backend, with an in-browser mock and sample data ([guide, in Spanish](frontend/docs/demo-mode.md)) |

## Highlights

- **Even split to the cent:** `BalanceCalculator` rounds each share down and distributes the remaining cents, so shares differ by one cent at most and no money is lost or invented.
- **Settlement algorithm:** `SettlementCalculator` splits members into debtors and creditors with two priority queues and repeatedly matches the largest debt with the largest credit, keeping the number of transactions low. Money is handled with `BigDecimal`, and both calculators are covered by unit tests.
- **Clean / hexagonal backend:** pure domain model, use cases behind input/output ports, and web and persistence adapters.
- **Demo mode with parity tests:** the in-browser mock ports both calculators to JavaScript and is checked against results produced by the real Java classes.
- **Frontend organised by domain:** components, hooks and services grouped per resource (group, expense, integrant, settlement).

## Architecture

```
┌────────────────────┐   HTTP / JSON   ┌──────────────────────────┐     ┌────────────┐
│  frontend (React)  │ ──────────────▶ │  backend (Spring Boot)   │ ──▶ │ PostgreSQL │
│  Vite · :5173      │ ◀────────────── │  REST API · :8080        │ ◀── │   :5435    │
└────────────────────┘                 └──────────────────────────┘     └────────────┘
```

## Run with Docker (recommended)

The only requirement is **Docker** (with Compose). No JDK, Maven or Node needed.

```bash
git clone https://github.com/leandro-mc/saldapp.git
cd saldapp
docker compose up --build
```

Then open **http://localhost:5173**. On the first start a one-shot `seed` service loads fictional demo data (3 groups: an open trip with 7 members and 12 expenses, a shared-flat group, and a closed group), so there is something to see right away. The home screen lists every group, newest first and 10 per page (`GET /groups?page=0`). There are no accounts, so everyone who can reach the app sees all of them.

| Service | URL |
|---|---|
| Web app | http://localhost:5173 |
| API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui/index.html |
| PostgreSQL | `localhost:5435` (`saldapp` / `saldapp`) |

Useful commands:

```bash
docker compose up --build -d      # run in the background
docker compose logs -f backend    # follow the API logs
docker compose down               # stop (data is kept in a volume)
docker compose down -v            # stop and wipe the database; demo data is reloaded on the next up
```

Ports, DB credentials and `SEED_DEMO_DATA=false` (start with an empty database) can be changed by copying [`.env.example`](.env.example) to `.env`. The seed only runs on an empty database, so it never touches groups you created yourself. You can also run it by hand against any running API: `node seed/seed.mjs`.

## Run without Docker

Requirements: JDK 21+, Maven, Docker (for PostgreSQL) and Node.js 22+.

```bash
git clone https://github.com/leandro-mc/saldapp.git
cd saldapp

# 1. Backend  (API on http://localhost:8080, Swagger UI at /swagger-ui/index.html)
cd backend
cp .env.example .env          # set DB credentials
docker compose up -d          # PostgreSQL on port 5435
mvn spring-boot:run

# 2. Frontend (new terminal, app on http://localhost:5173)
cd frontend
cp .env.example .env          # VITE_API_BASE_URL=http://localhost:8080
npm install
npm run dev
```

More details in each project's README: [backend](backend/README.md) · [frontend](frontend/README.md).

## Repository notes

This repository was built by merging the former `saldapp-backend` and `saldapp-frontend` repositories (rewritten into `backend/` and `frontend/`) so the history of both is kept: `git log -- backend` and `git log -- frontend` show each project's own commits. Unmerged side branches are preserved as `backend/dev`, `frontend/dev` and `frontend/agents-mejorar-interfaz-gastos`.

## License

[MIT](backend/LICENSE)
