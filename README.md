# Krikbuzz Live

**A real-time cricket match centre with live scoring, fan interaction, and AI-powered match insights.**

Krikbuzz Live is a full-stack cricket application where fans can follow scorecards, ball-by-ball updates, predictions, leaderboards, match chat, AI commentary, innings summaries, match-specific Q&A, and wicket push notifications. Admins manage teams, players, fixtures, tosses, Playing XIs, deliveries, and match simulation.

## Live application

| Resource | Link |
|---|---|
| **Frontend** | [https://krikbuzz-frontend-one.vercel.app/](https://krikbuzz-frontend-one.vercel.app/) |
| **Backend** | [https://krikbuzz-backend-awc4.onrender.com](https://krikbuzz-backend-awc4.onrender.com) |
| **Health endpoint** | [https://krikbuzz-backend-awc4.onrender.com/api/health](https://krikbuzz-backend-awc4.onrender.com/api/health) |
| Repository | [imniketpatil/KrikBuzz](https://github.com/imniketpatil/KrikBuzz) |
| Frontend source | [krikbuzz-frontend](https://github.com/imniketpatil/KrikBuzz/tree/master/krikbuzz-frontend) |
| Backend source | [krikbuzz-backend](https://github.com/imniketpatil/KrikBuzz/tree/master/krikbuzz-backend) |
| Architecture | [ARCHITECTURE.md](ARCHITECTURE.md) |

The frontend is deployed on Vercel and the Spring Boot backend is deployed on Render.

> **Hosting and availability:** The backend is deployed on Render's free tier. An external uptime bot calls `/api/health` every five minutes to help keep the service warm. PostgreSQL persistence and sequence-based reconnect support help the application resume match activity smoothly after service restarts.

## Project highlights

- **Redis Pub/Sub for horizontal event distribution:** events published by one backend instance are received by subscribed instances, allowing each WebSocket hub to broadcast to its locally connected fans. This provides the event-distribution foundation for horizontal scaling.
- **Real-time WebSocket match centre:** sequenced ball events are broadcast to connected clients, with PostgreSQL-backed ball replay after reconnect.
- **Firebase Cloud Messaging wicket notifications:** frontend token registration and backend notification processing are integrated for push delivery.
- **RabbitMQ asynchronous processing:** separates AI commentary, innings summaries, prediction scoring, and notification work from the live scoring path.
- **Grounded Ask the Match:** match-specific statistics tools provide stored match data to the AI.
- **AI innings summaries:** generated summaries include three highlights and are persisted for later retrieval.
- **Admin match operations:** team/player setup, toss, Playing XI selection, manual deliveries, simulation controls, and scheduled auto-start.
- **Deployed frontend and backend:** Vercel + Render deployment with an external five-minute health-check monitor.

## Features

### Cricket and administration
- Paginated match centre with LIVE, UPCOMING, and COMPLETED filters.
- Match scorecards, innings summaries, results, and player/team information.
- Admin match creation, team/player management, toss, and saved Playing XIs.
- Manual delivery entry, manual/automatic simulation controls, and scheduled auto-start.
- Persistent ball records with per-match sequence numbers, innings, over, batter, bowler, extras, and wicket details.

### Fan experience
- Match-specific over predictions and leaderboard.
- Persistent, paginated match chat with live WebSocket updates.
- AI moderation and chat rate limiting.
- AI-generated ball-by-ball commentary.
- AI-generated innings summaries with three highlights.
- Ask the Match for match-specific questions and statistics.
- Firebase Cloud Messaging integration for wicket push notifications.

### Real-time and scaling
- Native WebSocket endpoint at `/ws` for match events.
- Redis Pub/Sub distributes events between backend instances and their WebSocket sessions.
- Ball sequence cursor and PostgreSQL-backed replay for missed balls after reconnect.
- Frontend sequence handling ignores duplicate/old ball events and refreshes authoritative match data when it detects a sequence gap.

## Technology stack

| Area | Technology |
|---|---|
| Frontend | React 19, Vite 8, JavaScript/JSX |
| UI and routing | Tailwind CSS, React Router, Lucide React |
| State and API | TanStack React Query, Axios, Zustand |
| Charts | Recharts |
| Web push client | Firebase Web SDK |
| Backend | Java 21, Spring Boot 4.2.1, Spring MVC, Spring Security, Spring Data JPA |
| Persistence | PostgreSQL, Hibernate/JPA |
| Authentication | JWT (JJWT), BCrypt |
| Real-time and messaging | Spring WebSocket, Redis Pub/Sub, RabbitMQ / Spring AMQP |
| AI | Spring AI, OpenAI chat and moderation integrations |
| Push delivery | Firebase Admin SDK |
| Build | Maven Wrapper |

## API Documentation – Swagger UI

Krikbuzz Live uses **Swagger UI (OpenAPI 3)** to provide interactive REST API documentation. It allows developers to explore available endpoints, understand request and response structures, and test APIs directly from the browser.

### Features

- **Interactive API Documentation:** Browse all documented REST API endpoints.
- **JWT Authentication:** Authenticate using a Bearer JWT token through Swagger UI's Authorize option.
- **Request & Response Schemas:** View API parameters, request bodies, and response structures.
- **API Testing:** Execute API requests directly from the Swagger interface.
- **Centralized Documentation:** API metadata, descriptions, and authentication configuration are maintained using OpenAPI.

### Access Swagger UI

**Local Development**
```text
http://localhost:8080/swagger-ui.html
```

**OpenAPI Specification**
```text
http://localhost:8080/v3/api-docs
```

**Production**
```text
https://krikbuzz-backend-awc4.onrender.com/swagger-ui.html
```

### JWT Authentication

1. Open Swagger UI.
2. Click **Authorize**.
3. Enter your JWT access token.
4. Click **Authorize** to apply authentication.
5. Execute protected API endpoints using your authenticated session.

> **Note:** Public endpoints such as signup and login do not require JWT authentication. Protected endpoints require a valid access token.

### Technology

- Springdoc OpenAPI
- Swagger UI
- OpenAPI 3
- Spring Boot
- JWT (Bearer Token Authentication)

## Architecture overview

The React/Vite frontend calls the Spring Boot REST API using Axios and Bearer JWT authentication. Match events stream through a native WebSocket endpoint. PostgreSQL is the durable source of truth. Redis Pub/Sub distributes application events to WebSocket-serving backend instances. RabbitMQ handles asynchronous processing so AI generation and notification work do not block live scoring.

```mermaid
flowchart LR
  Browser[React + Vite frontend]
  API[Spring Boot REST API]
  WS[Spring WebSocket hub]
  DB[(PostgreSQL)]
  Redis[(Redis Pub/Sub)]
  Rabbit[(RabbitMQ)]
  AI[Spring AI + OpenAI]
  FCM[Firebase Cloud Messaging]
  Browser -->|REST + Bearer JWT| API
  Browser <-->|/ws match events| WS
  API --> DB
  API -->|committed match events| Redis
  Redis --> WS
  API -->|async domain events| Rabbit
  Rabbit -->|commentary and innings summary| AI
  AI -->|persist output| DB
  AI -->|publish generated events| Redis
  Rabbit -->|wicket notification work| FCM
  FCM --> Browser
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for component responsibilities, event flows, deployment topology, scaling notes, and the engineering work still to be completed.

## Main workflows

### Authentication
1. A fan signs up or logs in.
2. Spring Boot validates the request and stores/loads the user in PostgreSQL.
3. Passwords are hashed/verified using BCrypt.
4. The API returns a signed JWT and user details.
5. The frontend stores the session in `sessionStorage` and sends the token as a Bearer token on authenticated requests.
6. The backend JWT filter validates the token and establishes the security context.

### Ball processing and live updates
1. An admin delivery action or match simulator submits a delivery.
2. The backend processes the delivery and updates match state.
3. The ball is persisted with a monotonically increasing sequence number.
4. After the database transaction commits, the backend publishes the event.
5. Redis Pub/Sub distributes the event to backend instances.
6. Each WebSocket hub broadcasts the event to its locally connected clients.
7. The frontend applies consecutive sequence numbers and refreshes authoritative data if it detects a gap.

### Reconnect and replay
The client reconnects using its last received ball sequence. The backend queries PostgreSQL for balls with a greater sequence, returns them in ascending order, and resumes live delivery. Redis Pub/Sub is the distribution layer; PostgreSQL is the durable replay source for balls.

### AI and asynchronous processing
RabbitMQ decouples the live delivery path from AI and background tasks. Consumers process ball commentary, innings summaries, prediction scoring, and wicket notification work. AI outputs are persisted and relevant live events are published through Redis for WebSocket delivery.

### AI usage log

| AI capability | Technology / integration | Application usage |
|---|---|---|
| Ball-by-ball commentary | Spring AI + OpenAI | Generates contextual commentary from match delivery events. |
| Ask the Match | Spring AI + OpenAI with match-statistics tools | Answers match-specific questions using available score, player, over, recent-ball, and innings information. |
| Chat moderation | Spring AI + OpenAI-compatible moderation | Reviews fan chat messages as part of the message-processing workflow. |
| AI innings summaries | Spring AI + OpenAI | Produces an innings recap with three highlights and stores the generated summary for later retrieval. |

AI is used as an application feature for commentary, match Q&A, moderation, and innings summaries. Match records and statistics are retrieved from the backend data layer and supplied as context to relevant AI workflows. Firebase Cloud Messaging handles push delivery and is not an AI model.

## Project structure

```text
KrikBuzz/
├── krikbuzz-frontend/
│   ├── public/                 # Firebase messaging service worker
│   └── src/features/
│       ├── admin/               # Admin dashboard and management
│       ├── ask-match/           # Match Q&A
│       ├── auth/                # Login, signup, sessions
│       ├── chat/                # Match chat
│       ├── commentary/          # Live AI commentary
│       ├── innings-summary/     # AI innings summaries
│       ├── matches/             # Match centre and scorecards
│       ├── notifications/       # FCM permission and token registration
│       └── predictions/         # Predictions and leaderboard
└── krikbuzz-backend/
    └── src/main/java/com/krikbuzz/
        ├── ai/ auth/ chat/ common/
        ├── config/ match/ notification/
        ├── player/ prediction/ realtime/ team/ websocket/
```

## Getting started

### Prerequisites
- Java 21.
- Node.js 20.19+ or 22.12+ and npm for Vite 8.
- PostgreSQL, Redis, and RabbitMQ reachable by the backend.
- OpenAI API key for AI features.
- Firebase project configuration and Firebase Admin credentials for push notifications.

### Backend
Configure backend environment variables and external services. Configure Firebase Admin credentials outside the repository; never commit service-account files.

```powershell
cd krikbuzz-backend
.\mvnw.cmd spring-boot:run
```

On macOS/Linux: `./mvnw spring-boot:run`.

### Frontend

```powershell
cd krikbuzz-frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

On macOS/Linux, use `cp .env.example .env.local` instead of `Copy-Item`.

### Demo login accounts

Use dedicated demo accounts provisioned in the application database. Replace the placeholders below with the actual credentials configured for the deployed demo environment before sharing this README publicly.

| Role | Email | Password |
|---|---|---|
| FAN | `[DEMO_FAN_EMAIL]` | `[DEMO_FAN_PASSWORD]` |
| ADMIN | `[DEMO_ADMIN_EMAIL]` | `[DEMO_ADMIN_PASSWORD]` |

The FAN account is intended for match browsing, predictions, chat, and fan-facing AI features. The ADMIN account is intended for team/player setup, match configuration, toss and Playing XI management, manual deliveries, and simulation controls. Keep administrator access limited to trusted project maintainers.

### Useful commands

| Directory | Command | Purpose |
|---|---|---|
| Frontend | `npm run dev` | Start Vite development server |
| Frontend | `npm run build` | Build production assets |
| Frontend | `npm run preview` | Preview production build |
| Frontend | `npm run lint` | Run Oxlint |
| Backend | `.\mvnw.cmd test` | Run backend tests |
| Backend | `.\mvnw.cmd clean compile` | Compile backend |

## Environment variables

Use placeholders in example files. Never commit credentials, API keys, service-account JSON, or production secrets.

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API base URL; local: `http://localhost:8080/api`; production: `https://krikbuzz-backend-awc4.onrender.com/api` |
| `VITE_FIREBASE_API_KEY` | Firebase web configuration |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase web configuration |
| `VITE_FIREBASE_PROJECT_ID` | Firebase web configuration |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase web configuration |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase web configuration |
| `VITE_FIREBASE_APP_ID` | Firebase web configuration |
| `VITE_FIREBASE_VAPID_KEY` | Browser FCM token generation |

### Backend

| Variable | Purpose |
|---|---|
| `SPRING_PROFILES_ACTIVE` | Active Spring profile (`prod` in production) |
| `DB_URL` | PostgreSQL JDBC URL |
| `DB_USERNAME` / `DB_PASSWORD` | PostgreSQL credentials |
| `JWT_SECRET` | JWT signing secret |
| `RABBITMQ_URL` | RabbitMQ connection URL |
| `REDIS_HOST` / `REDIS_PORT` | Redis connection details |
| `REDIS_USERNAME` / `REDIS_PASSWORD` | Redis credentials |
| `OPENAI_API_KEY` | OpenAI API key |
| `GOOGLE_APPLICATION_CREDENTIALS` | Path to Firebase Admin service-account credentials |

The Firebase Admin service-account JSON is configured as a deployment secret file. Never put its contents in source control or documentation.

### Example environment files

Create `krikbuzz-frontend/.env.example` with the frontend variable names below, then provide the environment-specific values in your local `.env.local` file:

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_VAPID_KEY=your_firebase_web_push_vapid_key
```

For the backend, maintain a local environment reference with the following variable names and connect them to your development services:

```dotenv
SPRING_PROFILES_ACTIVE=dev
DB_URL=jdbc:postgresql://localhost:5432/krikbuzz
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
JWT_SECRET=replace_with_a_long_random_secret
RABBITMQ_URL=amqp://localhost:5672
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_USERNAME=default
REDIS_PASSWORD=your_redis_password
OPENAI_API_KEY=your_openai_api_key
GOOGLE_APPLICATION_CREDENTIALS=path/to/firebase-service-account.json
```

Use the variable names required by the active Spring profile. Keep real credentials in local environment configuration or deployment secret storage.

## API overview

The API is rooted at `/api`. Signup/login and health are public. Most fan-facing match operations require `FAN` or `ADMIN`; administrative writes require `ADMIN`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/signup` | Register a fan |
| POST | `/api/auth/login` | Authenticate and receive JWT |
| GET | `/api/auth/me` | Get authenticated user |
| GET | `/api/matches` | List/filter matches |
| GET | `/api/matches/{matchId}` | Match details |
| GET | `/api/matches/{matchId}/result` | Match result |
| POST | `/api/matches` | Create match (admin) |
| POST | `/api/matches/{matchId}/toss` | Record toss (admin) |
| POST | `/api/matches/{matchId}/playing-xi/{teamId}` | Set Playing XI (admin) |
| POST | `/api/matches/{matchId}/start` | Start match (admin) |
| POST | `/api/matches/{matchId}/deliveries` | Submit manual delivery (admin) |
| POST | `/api/matches/{matchId}/simulation/start` | Start simulation (admin) |
| POST | `/api/matches/{matchId}/simulation/stop` | Stop simulation (admin) |
| GET | `/api/matches/{matchId}/simulation/status` | Simulation status |
| GET | `/api/matches/{matchId}/summary` | Match summary |
| GET | `/api/matches/{matchId}/innings-summaries` | Saved AI innings summaries |
| GET | `/api/players` | List players |
| GET | `/api/teams` | List teams |
| POST | `/api/matches/{matchId}/predictions` | Submit over prediction |
| GET | `/api/matches/{matchId}/predictions/leaderboard` | Prediction leaderboard |
| POST | `/api/matches/{matchId}/chat` | Send chat message |
| GET | `/api/matches/{matchId}/chat` | Retrieve chat history |
| POST | `/api/matches/{matchId}/ask` | Ask a match-specific question |
| POST | `/api/notifications/register` | Register FCM token |
| DELETE | `/api/notifications/unregister` | Unregister FCM token |

## WebSocket

Production: `wss://krikbuzz-backend-awc4.onrender.com/ws?matchId={matchId}&since={lastBallSeq}`

Local: `ws://localhost:8080/ws?matchId={matchId}&since={lastBallSeq}`

The match ID is a UUID and `since` is the last ball sequence received by the client. Ball events carry increasing sequence numbers. Other live event types include chat, commentary, innings summaries, and match completion.

## Feature implementation status

The following table summarizes the implemented application features and the capabilities delivered across the frontend, backend, and supporting services.

| Requirement | Status | Implementation |
|---|---|---|
| M1 — Authentication and roles | ✅ Done | Signup/login, JWT authentication, BCrypt password hashing, and server-side FAN/ADMIN authorization. |
| M2 — Live feed and data model | ✅ Done | Persistent sequenced deliveries, match state, scorecard calculations, admin delivery entry, and match simulation. |
| M3 — Real-time communication | ✅ Done | WebSocket events, sequence-aware frontend updates, reconnect cursor, PostgreSQL ball replay, and Redis event distribution. |
| M4 — Predictions and leaderboard | ✅ Done | Over predictions, duplicate-prevention constraints, scoring workflow, and leaderboard. |
| M5 — Fan chat | ✅ Done | Persistent match chat, live WebSocket updates, rate limiting, and AI moderation. |
| M6 — AI features | ✅ Done | Ball commentary, match-specific Ask the Match, and AI innings summaries with three highlights. |
| M7 — Product experience | ✅ Done | Responsive mobile-first interface, loading/empty/error handling, fan views, and admin workflows. |
| G1 — Redis multi-instance event distribution | ✅ Done | Redis Pub/Sub distributes backend events to WebSocket hubs, supporting horizontal event fan-out across instances. |
| G2 — AI innings summary | ✅ Done | Summary generation, persistence, three highlights, API retrieval, and live event delivery. |
| Bonus — Wicket push notifications | ✅ Implemented | Firebase Web SDK token registration, backend notification processing, and FCM integration. |

## Engineering quality and verification

The project includes backend tests for selected services/controllers and frontend lint/build commands. The engineering roadmap in `ARCHITECTURE.md` outlines further opportunities for API contract coverage, backend unit/integration tests, and frontend component/integration tests. The prioritized implementation checklist is in [ARCHITECTURE.md](ARCHITECTURE.md).

```powershell
# Backend
cd krikbuzz-backend
.\mvnw.cmd clean test

# Frontend
cd ..\krikbuzz-frontend
npm ci
npm run lint
npm run build
```

## Deployment and uptime monitoring

- **Frontend:** [Vercel deployment](https://krikbuzz-frontend-one.vercel.app/)
- **Backend:** [Render deployment](https://krikbuzz-backend-awc4.onrender.com)
- **Health check:** [JSON health endpoint](https://krikbuzz-backend-awc4.onrender.com/api/health)

An external uptime bot calls the health endpoint every five minutes to help keep the Render service warm. Persistent match data and sequence-based reconnect support help the application resume activity after service restarts.

## Contributing

1. Create a focused branch from `master`.
2. Keep changes scoped to the frontend or backend area.
3. Add or update tests for behavior changes.
4. Run the relevant frontend and backend checks.
5. Open a pull request with a summary and verification notes.
