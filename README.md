![ProgressHub](docs/banner.svg)
# 🏔️ ProgressHub

**Turn big goals into small daily steps.**

ProgressHub is a habit tracker and AI study planner. Tell **Steppie**, the built-in AI coach, what you want to learn, and get a roadmap you can schedule, track and finish.

🔗 **[Try the live app](https://progresshub-frontend-one.vercel.app)** *(the free backend may take a minute or two to wake up)*

---

## ✨ What you can do

| | Feature | What it does |
|---|---|---|
| ✅ | **Habits and schedules** | Repeating habits with streaks, plus one-time tasks |
| 🤖 | **Steppie AI** | Chat about your level and weak topics, then generate a roadmap |
| 📄 | **Your own material** | Add a syllabus or notes (text or PDF) and the roadmap follows it |
| 🗓️ | **Smart scheduling** | Pick a start date and study days |
| 🔁 | **Missed schedules** | Move them to today or delete them |
| 📊 | **Analytics** | Activity calendar, habit podium and a mountain-climb progress view |
| 🎮 | **Gamification** | Earn XP, level up and get cheered on by a buddy |
| 🔔 | **Reminders** | Browser notifications while the app is open |
| 📅 | **Google Calendar** | Sync upcoming schedules |
| 🌗 | **Light and dark themes** | A trail-map design |

---

## 🧠 How Steppie uses your material (RAG)

```mermaid
flowchart LR
    A[Your text or PDF] --> B[Split into chunks]
    B --> C[Create embeddings]
    C --> D[(PostgreSQL + pgvector)]
    E[Your goal and chat] --> F[Find closest chunks]
    D --> F
    F --> G[Gemini]
    G --> H[Roadmap]
```

Uploading material is optional. Without it, Steppie builds the roadmap from your goal and chat.

---

## 🛠️ Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, React Router, Axios |
| Backend | Java 21, Spring Boot 4, Spring Security, JPA, Flyway |
| Database | PostgreSQL (Neon) with pgvector |
| AI | Google Gemini |
| Login | JWT, refresh cookies, Google Sign-In |
| DevOps | GitHub Actions, Docker, Render, Vercel |

```
React app  ──REST──▶  Spring Boot API  ──▶  PostgreSQL
                           │
                           └──▶  Gemini and Google Calendar
```

---

## 🚀 Run it locally

**You need:** Java 21, Node.js 22, and PostgreSQL with the `pgvector` extension.

### 1. Clone

```bash
git clone https://github.com/Amisha103/ProgressHub.git
cd ProgressHub
```

### 2. Backend

Set these environment variables:

| Variable | Value |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/progresshub` |
| `DB_USERNAME`, `DB_PASSWORD` | Your database login |
| `JWT_SECRET` | A random string of 32+ characters |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | From Google Cloud Console |
| `GOOGLE_REDIRECT_URI` | `http://localhost:8080/api/calendar/oauth/callback` |
| `GOOGLE_TOKEN_ENCRYPTION_KEY` | A Base64-encoded 32-byte key (`openssl rand -base64 32`) |
| `FRONTEND_ORIGIN` | `http://localhost:5173` |
| `GEMINI_API_KEY` | From Google AI Studio |

```bash
cd backend
./mvnw spring-boot:run
```

### 3. Frontend

Create `frontend/.env.local`:

```
VITE_API_BASE_URL=http://localhost:8080/api
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

---

## 📁 Project structure

```
ProgressHub
├── backend
│   └── src/main
│       ├── java/com/progresshub   # auth, habit, task, roadmap, steppie, calendar
│       └── resources/db/migration # Flyway migrations
├── frontend
│   └── src                        # pages, components, services, styles
└── .github/workflows              # CI/CD pipeline
```

---

## 🔄 CI/CD

Every push and pull request lints and builds the frontend and tests the backend. A push to `main` that passes can trigger a Render deploy through the `RENDER_DEPLOY_HOOK_URL` secret. Vercel deploys the frontend from GitHub.

---

## 🗺️ Ideas for later

- Reminders when the app is closed
- View and restore archived habits
- Better mobile experience

---

Made with ☕ by [Amisha](https://github.com/Amisha103)
