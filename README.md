# Krikbuzz Live

**A real-time cricket match centre with live scoring, fan interaction, and AI-assisted match insights.**

Krikbuzz Live is a full-stack cricket application. Fans can follow match scorecards, predictions, leaderboards, chat, live commentary, AI innings summaries, and ask match-specific questions. Admins manage players, teams, fixtures, tosses, Playing XIs, manual deliveries, and automatic simulation.

This README was written from the source currently present in this repository. Feature code is not the same as production verification; see [implementation status](#feature-implementation-status) and [known limitations](#known-limitations-and-follow-up-work).

## Live demo and repositories

| Resource | Link |
|---|---|
| Live application | No deployed application URL was found in repository configuration. Add the public URL here when available. |
| Repository | [imniketpatil/KrikBuzz](https://github.com/imniketpatil/KrikBuzz) |
| Frontend | [krikbuzz-frontend](https://github.com/imniketpatil/KrikBuzz/tree/master/krikbuzz-frontend) |
| Backend | [krikbuzz-backend](https://github.com/imniketpatil/KrikBuzz/tree/master/krikbuzz-backend) |
| Architecture document | No separate `ARCHITECTURE.md` is currently present. The overview below summarizes the inspected implementation. |

## Screenshots and preview

No application screenshots were found in the repository. Add reviewed, non-sensitive captures and replace each note below with an image link.

- **Match Centre:** capture the status filters, match cards, and pagination.
- **Live scoreboard:** capture the innings scorecard and live connection indicator.
- **Commentary and chat:** capture the commentary and match conversation sections.
- **Predictions:** capture the prediction form and leaderboard.
- **Ask the Match and innings summaries:** capture the AI question panel and completed-innings reports.
- **Notifications:** capture the permission and notification settings state.
- **Admin:** capture player, team, match setup, manual delivery, and simulation controls.

Suggested workflow: save sanitized screenshots in a new `docs/screenshots/` directory, remove account identifiers and tokens, then add standard Markdown image links here.

## Features

### Cricket and administration

- Paginated match lists with LIVE, UPCOMING, and COMPLETED status filters, scorecards, match summaries, and result details.
- Match creation, team and player management, toss, and saved Playing XIs with batting order, captain, and wicketkeeper.
- Manual delivery entry and admin simulation start/stop controls for live matches.
- Optional scheduled automatic match start after the scheduled time when the toss has been recorded.
- Database-backed ball records with a unique per-match sequence, score, innings, over, batter, bowler, extras, and wicket details.

### Fan features

- Match-specific predictions for future overs and a leaderboard.
- Persistent, paginated match chat with live WebSocket messages, in-memory per-user rate limiting, and AI moderation.
- Live AI commentary, AI-generated innings summaries, and an Ask Krikbuzz AI match question interface.
- Firebase web push setup and backend wicket notification processing.

### Real-time behavior

- A native WebSocket endpoint at `/ws` streams match events.
- Redis Pub/Sub distributes backend events to WebSocket-serving instances.
- Reconnection uses a ball sequence cursor. The backend replays stored ball events after that cursor; replay for chat, commentary, innings summaries, and completion events is not implemented in the same replay path.
- The frontend updates match score query data from consecutive ball events and refetches authoritative match data on a detected sequence gap.

## Technology stack

Versions below come from the project manifests. Frontend package versions use semver ranges in `package.json`; the lockfile records resolved versions.

| Area | Technology |
|---|---|
| Frontend | React `^19.3.1`, React DOM `^19.3.1`, Vite `^8.4.5`, JavaScript/JSX |
| UI and routing | Tailwind CSS `^4.3.5`, React Router DOM `^7.18.8`, Lucide React `^1.96.0` |
| Frontend state and API | TanStack React Query `^5.108.10`, Axios `^1.23.0`, Zustand `^5.1.1` |
| Charts | Recharts `^3.11.3` |
| Web push client | Firebase Web SDK `^13.5.1` |
| Backend | Java 21, Spring Boot `4.2.1`, Spring MVC, Spring Security, Spring Data JPA |
| Persistence | PostgreSQL through the PostgreSQL JDBC driver and Hibernate/JPA |
| Authentication | JWT via JJWT `0.12.6`; BCrypt password encoder |
| Real-time and messaging | Spring WebSocket, Redis Pub/Sub, RabbitMQ / Spring AMQP |
| AI | Spring AI BOM `2.1.1`, OpenAI chat and moderation integrations |
| Push delivery | Firebase Admin SDK `9.12.0` |
| Backend build | Maven Wrapper (`mvnw`, `mvnw.cmd`) |

## Architecture

The React application calls the Spring API using a shared Axios client. Match updates use a native browser WebSocket connection. PostgreSQL stores domain records; Redis Pub/Sub broadcasts application events; RabbitMQ handles asynchronous commentary, innings-summary, prediction-scoring, and wicket-notification work.

```mermaid
flowchart LR
  Browser[React + Vite browser app]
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
  API -->|committed realtime events| Redis
  Redis --> WS
  API -->|async domain events| Rabbit
  Rabbit -->|ball commentary and innings summary| AI
  AI -->|persist generated output| DB
  AI -->|publish generated events| Redis
  Rabbit -->|wicket notification work| FCM
  FCM --> Browser
```

Redis Pub/Sub is used for event distribution, not as a durable event store. Ball replay reads persisted balls from PostgreSQL. RabbitMQ queues are declared in backend configuration; availability and delivery guarantees depend on the deployed broker configuration.

## Application workflows

### Signup and authenticated API calls

```mermaid
sequenceDiagram
  actor Fan
  participant UI as React UI
  participant API as Spring API
  participant DB as PostgreSQL
  Fan->>UI: Submit signup or login
  UI->>API: POST /api/auth/signup or /api/auth/login
  API->>DB: Load or save user; BCrypt verifies/hashes password
  API-->>UI: ApiResponse with token and user
  UI->>UI: Store session in sessionStorage
  UI->>API: Later request with Authorization: Bearer token
  API->>API: JWT filter validates token and loads roles
```

Signup assigns the `FAN` role. No public admin bootstrap or role-promotion endpoint was found.

### Match setup, start, and deliveries

```mermaid
flowchart TD
  Admin --> Create[Create match and teams]
  Create --> XIs[Save both Playing XIs]
  XIs --> Toss[Conduct toss]
  Toss --> Start[Start match]
  Start --> State[Initialize match state and mark LIVE]
  State --> Sim[Simulator emits deliveries on configured interval]
  Manual[Admin manual delivery] --> Process[Delivery processing]
  Sim --> Process
  Process --> Persist[Persist ball and match state]
  Persist --> Publish[Publish ball event after transaction]
  Publish --> Redis[Redis Pub/Sub]
  Redis --> Socket[WebSocket clients subscribed to match]
  Persist -->|over completed| ScorePredictions[RabbitMQ prediction scoring]
```

`krikbuzz.simulator.interval-ms` defaults to 3000 ms in the development profile. The backend also has a scheduled match-start service that checks due upcoming matches every 30 seconds and requires `autoStartEnabled` plus completed toss fields. The match-start event listener currently starts the simulator after a match is started; see [limitations](#known-limitations-and-follow-up-work) for this behavior.

### WebSocket reconnect and ball replay

```mermaid
sequenceDiagram
  participant Client
  participant WS as WebSocket handler/hub
  participant DB as PostgreSQL
  Client->>WS: Connect /ws?matchId={uuid}&since={seq}
  WS->>DB: Query stored balls where seq > since, ordered by seq
  DB-->>WS: Missed ball events
  WS-->>Client: Replay missed balls, then register live session
  WS-->>Client: Broadcast later events for the match
```

The `since` replay path covers balls only. The frontend keeps already received chat, commentary, and innings summaries during a connection retry within the mounted page session, but does not receive a server replay for those event types after a refresh.

### AI and event processing

```mermaid
flowchart LR
  Ball[Committed ball] -->|RabbitMQ| CommentaryConsumer[AI commentary consumer]
  CommentaryConsumer --> Model[OpenAI chat model]
  Model --> CommentaryDB[(ai_commentaries)]
  CommentaryDB --> Redis[Redis event publish]
  Redis --> WS[Match WebSocket]

  InningsEnd[Innings completed event] -->|RabbitMQ| SummaryConsumer[AI innings summary consumer]
  SummaryConsumer --> Stats[Build summary from stored innings balls]
  Stats --> Model
  Model --> SummaryDB[(ai_innings_summaries)]
  SummaryDB --> Redis

  Ask[POST /matches/{id}/ask] --> AskService[AskMatchService + match tools]
  AskService --> StatsDB[(Match statistics from persisted data)]
  AskService --> Model
  Model --> Answer[AskMatchResponse]
```

Chat uses the Spring AI moderation model synchronously before message persistence. Ask the Match provides the model with match-specific statistics tools and system instructions that constrain answers to match context; the model is still an external dependency and prompt instructions are not a formal correctness proof.

## Project structure

```text
KrikBuzz/
├── krikbuzz-frontend/
│   ├── public/                 # Firebase messaging service worker
│   ├── src/
│   │   ├── components/         # Shared route/session components
│   │   ├── features/
│   │   │   ├── admin/          # Admin dashboard and management features
│   │   │   ├── ask-match/      # Match question UI/service/hook
│   │   │   ├── auth/           # Login, signup, session handling
│   │   │   ├── chat/           # Match chat UI and history
│   │   │   ├── commentary/     # Live AI commentary
│   │   │   ├── innings-summary/# Persisted and live AI innings reports
│   │   │   ├── matches/        # Match Centre, scorecards, WebSocket sync
│   │   │   ├── notifications/  # FCM permission and token registration
│   │   │   └── predictions/    # Prediction form and leaderboard
│   │   ├── layouts/ pages/ routes/ services/ store/ utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── krikbuzz-backend/
    ├── src/main/java/com/krikbuzz/
    │   ├── auth/ ai/ chat/ match/ notification/
    │   ├── player/ prediction/ realtime/ team/
    │   ├── config/ common/ controller/
    │   └── KrikbuzzBackendApplication.java
    ├── src/main/resources/application*.properties
    ├── src/test/java/
    ├── pom.xml
    ├── mvnw
    └── mvnw.cmd
```

## Getting started

### Prerequisites

- Java 21. The repository includes the Maven Wrapper, so a separate Maven installation is not required.
- Node.js 20.19+ or 22.12+ and npm for Vite 8.
- PostgreSQL, Redis, and RabbitMQ reachable by the backend.
- An OpenAI API key for AI features.
- Firebase project configuration and server-side Google Application Default Credentials for push delivery, if testing notifications.

No Docker Compose file, migration tool configuration, or seeded demo match was found. Start/configure the external services separately.

### Backend

1. Create a PostgreSQL database and configure the variables described in [environment variables](#environment-variables). The development properties use Redis at `localhost:6379`, RabbitMQ at `localhost:5672`, and the API port `8080`.
2. Configure Firebase Admin Application Default Credentials outside the repository if testing server-side push delivery. Do not commit service-account files.
3. Start the backend from the repository root:

```powershell
cd krikbuzz-backend
.\mvnw.cmd spring-boot:run
```

On macOS/Linux:

```sh
cd krikbuzz-backend
./mvnw spring-boot:run
```

The current development profile uses Hibernate `ddl-auto=update`; the repository does not include Flyway or Liquibase migrations.

### Frontend

```powershell
cd krikbuzz-frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

On macOS/Linux, replace `Copy-Item` with `cp .env.example .env.local`. Set frontend Firebase values only if testing web push. Vite serves the app at its printed local URL (the backend CORS configuration currently permits `http://localhost:5173`).

### Available commands

| Directory | Command | Purpose |
|---|---|---|
| Frontend | `npm run dev` | Start Vite development server |
| Frontend | `npm run build` | Create production assets in `dist/` |
| Frontend | `npm run preview` | Preview the production build |
| Frontend | `npm run lint` | Run Oxlint |
| Backend | `./mvnw test` or `.\mvnw.cmd clean test` | Run Maven tests |
| Backend | `./mvnw clean compile` or `.\mvnw.cmd clean compile` | Compile backend |

## Environment variables

Values below are placeholders. Never put real secrets in a committed example file. The backend development profile reads its environment variables from the process environment; a `.env` file is not loaded automatically by Spring Boot.

### Frontend

| Variable | Required for | Example |
|---|---|---|
| `VITE_API_BASE_URL` | API and WebSocket service base; optional for local default | `http://localhost:8080/api` |
| `VITE_FIREBASE_API_KEY` | Firebase web push | `<firebase-web-api-key>` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase web push | `<project>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase web push | `<firebase-project-id>` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase web configuration | `<project>.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase web push | `<sender-id>` |
| `VITE_FIREBASE_APP_ID` | Firebase web configuration | `<firebase-app-id>` |
| `VITE_FIREBASE_VAPID_KEY` | Browser FCM token generation | `<web-push-vapid-public-key>` |

The Firebase web settings and VAPID public key are browser configuration, not Firebase Admin credentials. The app’s `.env.example` lists these keys with empty values.

### Backend

| Variable | Purpose | Example placeholder |
|---|---|---|
| `DB_URL` | JDBC URL for PostgreSQL | `jdbc:postgresql://localhost:5432/<database>` |
| `DB_USERNAME` | Database username | `<database-user>` |
| `DB_PASSWORD` | Database password | `<database-password>` |
| `JWT_SECRET` | Base64 HMAC signing key | `<base64-encoded-random-secret>` |
| `OPENAI_API_KEY` | Spring AI OpenAI chat and moderation calls | `<openai-api-key>` |

Firebase Admin uses Google Application Default Credentials in `FirebaseConfig`; no service-account secret is stored in application properties. Redis and RabbitMQ are configured through Spring properties in the development profile; no dedicated environment variable mapping for them was found in the checked configuration.

## API overview

The backend is rooted at `/api`. `ApiResponse<T>` responses have `success`, `message`, `status`, `data`, and `timestamp`; several match endpoints return DTOs or entities directly instead. The security policy permits unauthenticated health, signup, login, and WebSocket handshake. Most read/interactive routes require `FAN` or `ADMIN`; administrative writes default to `ADMIN` unless specifically allowed.

| Method and endpoint | Access | Request / response summary |
|---|---|---|
| `GET /api/health` | Public | Health response. |
| `POST /api/auth/signup` | Public | `{name,email,password}` → `ApiResponse` containing `{token,user:{id,name,email,role}}`; new signup role is `FAN`. |
| `POST /api/auth/login` | Public | `{email,password}` → same auth response shape. |
| `GET /api/auth/me` | FAN/ADMIN | Returns the authenticated username/email string. |
| `GET /api/matches` | FAN/ADMIN | With no query params, legacy raw match array. With `status`, paginated response; `page` defaults to `0`, `size` to `10`, maximum size is `50`. |
| `POST /api/matches` | ADMIN | `{team1Id,team2Id,venue,scheduledAt,totalOvers,autoStartEnabled}` → Match entity. `autoStartEnabled` defaults to false. |
| `GET /api/matches/{matchId}` | FAN/ADMIN | `MatchResponseDto`, including status, teams, toss/result fields, auto-start flag, sequence cursor, and innings summaries. |
| `GET /api/matches/{matchId}/result` | FAN/ADMIN | Match status, winner, result type, margin, and result description. |
| `POST /api/matches/{matchId}/toss` | ADMIN | No body → toss winner, decision, batting-first and bowling-first teams. |
| `POST /api/matches/{matchId}/playing-xi/{teamId}` | ADMIN | `{playerIds,captainId,wicketKeeperId}`; exactly 11 IDs are required. Returns an `ApiResponse` with selected XI data. |
| `GET /api/matches/{matchId}/playing-xi/{teamId}` | FAN/ADMIN | Saved XI records for the team. |
| `POST /api/matches/{matchId}/start` | ADMIN | No body → Match entity after state initialization. |
| `POST /api/matches/{matchId}/deliveries` | ADMIN | Delivery fields: run components, boundary type, wicket flag/type → delivery response with sequence, innings, over, participants and scoring. |
| `GET /api/matches/{matchId}/summary` | FAN/ADMIN | Match status/result, innings score summaries, highest run scorer and wicket taker. |
| `GET /api/matches/{matchId}/innings-summaries` | FAN/ADMIN | List of saved AI innings summaries, including three highlight fields mapped to a `highlights` array. |
| `POST /api/matches/{matchId}/simulation/start` | ADMIN | No body → `{message,status:"RUNNING"}`. |
| `POST /api/matches/{matchId}/simulation/stop` | ADMIN | No body → `{message,status:"STOPPED"}`. Stop waits for any current delivery to finish. |
| `GET /api/matches/{matchId}/simulation/status` | FAN/ADMIN | `{matchId,running,status}`. |
| `POST /api/matches/{matchId}/simulate` | ADMIN | Existing alternate simulation-start route; the frontend uses `/simulation/start`. |
| `GET /api/players`, `GET /api/players/{id}` | FAN/ADMIN | `ApiResponse` with player list/detail. |
| `POST /api/players` | ADMIN | `{name,role,canBowl}` → `ApiResponse<PlayerResponse>`. Roles: `BATSMAN`, `BOWLER`, `ALL_ROUNDER`, `WICKET_KEEPER`. |
| `GET /api/teams`, `GET /api/teams/{teamId}` | FAN/ADMIN | `ApiResponse` with team list/detail and players. |
| `POST /api/teams` | ADMIN | `{name,shortName,country}` → `ApiResponse<TeamResponse>`. |
| `POST /api/teams/{teamId}/players` | ADMIN | `{playerIds:[...]}` → updated team in `ApiResponse`. |
| `GET /api/matches/{matchId}/predictions/status?innings=1&over=5` | FAN/ADMIN | Current user prediction availability and prior selection. |
| `POST /api/matches/{matchId}/predictions` | FAN/ADMIN | `{innings,over,bucket}`; bucket strings are `0-5`, `6-10`, and `11+`. |
| `GET /api/matches/{matchId}/predictions/leaderboard` | FAN/ADMIN | List of `{userId,name,points,rank}`. |
| `POST /api/matches/{matchId}/chat` | FAN/ADMIN | `{text}` → persisted chat message. Messages are limited to 500 characters. |
| `GET /api/matches/{matchId}/chat?page=0&size=30` | FAN/ADMIN | Chronological page of messages; backend accepts page sizes from 1 through 50. |
| `POST /api/matches/{matchId}/ask` | FAN/ADMIN | `{question}` (max 500 chars) → `{answer}`. |
| `POST /api/notifications/register`, `DELETE /api/notifications/unregister` | FAN/ADMIN | `{token}`; register returns 200 and unregister returns 204. |

Validation and domain errors are generally returned as `ApiResponse` with `success:false`, a message, status, null data, and timestamp. The global handler maps several domain exceptions to HTTP statuses; verify endpoint-specific behavior when integrating clients.

## WebSocket protocol

Connect to the backend host using:

```text
ws://localhost:8080/ws?matchId={matchId}&since={lastBallSeq}
```

Use `wss://` behind HTTPS. `matchId` must be a UUID; `since` is a non-negative sequence number and defaults to `0` on the backend. The current handshake is public in `SecurityConfig`; do not assume JWT is required on the socket.

Representative ball event from `BallMessage`:

```json
{
  "type": "ball",
  "seq": 278,
  "innings": 2,
  "overNumber": 5,
  "deliveryInOver": 4,
  "striker": "Player A",
  "nonStriker": "Player B",
  "bowler": "Player C",
  "batterRuns": 4,
  "totalRuns": 4,
  "isLegalDelivery": true,
  "isWicket": false,
  "wicketType": null
}
```

Other event types include `chat`, `commentary`, `innings-summary`, and `match-completed`. They are routed by match through the Redis event envelope and broadcast as JSON payloads. The frontend parses JSON defensively and filters event types in their respective features.

Ball sequence rules in the frontend score updater accept only `seq === lastBallSeq + 1`. Duplicates and older events are ignored. A sequence gap invalidates match queries and reconnects only after refreshed match data supplies a committed cursor. Backend replay queries stored balls with `seq > since`, ordered ascending. Non-ball events are not part of that replay query, so their saved history is loaded through REST where available (chat and innings summaries); live commentary has no GET history endpoint in the inspected controller set.

## Authentication and security

- Passwords are hashed with `BCryptPasswordEncoder`.
- Login/signup return a signed JWT and user object. `JwtService` uses an HMAC secret from `JWT_SECRET` and an expiration setting; the development profile configures one day.
- The frontend stores the authenticated session in `sessionStorage`. The shared Axios request interceptor adds `Authorization: Bearer <token>`; the token is not logged by the app.
- `AuthSessionManager` validates restored sessions with `/api/auth/me` and clears the session/query cache after unauthorized responses.
- Roles are `FAN` and `ADMIN`. Fans can read match data and use predictions, chat, and Ask the Match. Admins can access the dashboard and perform player/team/match setup, delivery, and simulation writes.
- CORS in the inspected backend config permits `http://localhost:5173`; production origins need deliberate configuration.
- The `/ws` handshake is currently public. WebSocket access control should be reviewed before exposing sensitive or private match streams.
- No public admin-account provisioning workflow or demo credentials were found. Signup creates `FAN` accounts.

## AI integrations

The backend uses Spring AI’s OpenAI chat and moderation interfaces. The exact deployed model selection depends on runtime configuration; no model name is asserted here unless explicitly configured in the inspected files.

| Feature | Input and processing | Grounding and limits |
|---|---|---|
| Ball commentary | An after-commit ball event enters RabbitMQ; a consumer sends innings/over/delivery, players, runs, and wicket details to the chat model, persists commentary, then publishes it through Redis/WebSocket. | Prompt restricts output to supplied delivery facts, caps length at 25 words, and asks not to invent events/statistics. It is generated text and is not a formal correctness guarantee. |
| Ask the Match | REST request creates match-scoped `MatchStatisticsTools`. The model can call tools for score, player batting/bowling, over details, recent balls, innings summary, and player comparisons. | Tool results are the stated source of truth. System instructions constrain questions to the specific match and direct the model to say when information is unavailable. Model output remains probabilistic. |
| Chat moderation | `ModerationModel` checks message text synchronously before persistence. Flagged messages raise a guideline exception and are mapped to HTTP 422. | Rate limiting is five messages per user in a ten-second window, held in process memory. It is not a shared Redis limiter across backend instances. |
| Innings summary | On innings completion, the consumer derives total runs, wickets, legal balls, run rate, and team from stored balls/match state, requests exactly three highlights, persists them, and publishes a WebSocket event. | The consumer validates that all three generated fields are present and nonblank. A GET endpoint returns persisted summaries after page refresh. |

### AI usage log

Product AI integrations verified in source are Spring AI/OpenAI chat generation for ball commentary and innings summaries, match-statistics tool-assisted Q&A, and OpenAI-compatible moderation through Spring AI. Firebase is used for push notifications, not for AI. No development AI assistant usage log or evidence was found in the repository, so no coding-assistant history is claimed here.

## Database design

The backend uses JPA entities and PostgreSQL. `MatchStateEntity` stores a one-to-one match state and JSONB arrays/maps for lineups and innings progression state. Teams and players have a many-to-many `team_players` membership table; a separate `MatchPlayingXI` entity records batting order, captain, and wicketkeeper for a match/team/player selection.

```mermaid
erDiagram
  USER ||--o{ CHAT_MESSAGE : sends
  USER ||--o{ PREDICTION : submits
  USER ||--o{ PUSH_SUBSCRIPTION : registers
  TEAM }o--o{ PLAYER : squad_membership
  TEAM ||--o{ MATCH : team1
  TEAM ||--o{ MATCH : team2
  MATCH ||--|| MATCH_STATE : tracks
  MATCH ||--o{ BALL : records
  MATCH ||--o{ MATCH_PLAYING_XI : selects
  TEAM ||--o{ MATCH_PLAYING_XI : represents
  PLAYER ||--o{ MATCH_PLAYING_XI : selected_player
  MATCH ||--o{ CHAT_MESSAGE : contains
  MATCH ||--o{ PREDICTION : receives
  MATCH ||--o{ AI_COMMENTARY : generates
  MATCH ||--o{ AI_INNINGS_SUMMARY : summarizes
```

UUIDs are used for primary identifiers. Balls have a unique `(match_id, seq)` constraint. Predictions have a uniqueness constraint per `(user_id, match_id, innings, over_number)`. AI commentary is unique per match/ball sequence; AI innings summaries are unique per match/innings.

## Testing

### Backend

The repository currently contains a Spring context-load test and match pagination service/controller tests. The MockMvc controller tests cover legacy-array routing, paginated responses, invalid parameters, and authorization; service tests cover status filtering, defaults, page boundaries, empty results, and validation.

```powershell
cd krikbuzz-backend
.\mvnw.cmd clean test
```

### Frontend

The frontend defines `npm run lint` (Oxlint) and `npm run build` (Vite). No frontend test script or automated component/integration test suite was found.

```powershell
cd krikbuzz-frontend
npm ci
npm run lint
npm run build
```

No load-test result, 50-client WebSocket result, delivery-latency result, Firebase delivery test, or full browser-to-backend end-to-end report is committed here. Commands above are instructions; this README does not claim a test run.

## Demo access

No verified public demo URL or public credentials were found. Create a `FAN` test account with the signup page/API. Admin role provisioning is not exposed through signup; use a trusted environment-specific provisioning process outside this README. Do not publish real credentials.

## Feature implementation status

Status is based on source inspection and checked-in test coverage, not a production deployment or load test. “Not verified” means code exists but its runtime behavior was not independently exercised in this audit.

| Requirement | Status | Evidence and caveat |
|---|---|---|
| M1 — Authentication and roles | 🟡 Partially Implemented | Signup/login, JWT, BCrypt, and FAN/ADMIN guards exist. No public admin provisioning flow or auth integration test was found. |
| M2 — Live feed and data model | 🟡 Partially Implemented | Matches, teams, players, XIs, toss, delivery processing, state, and simulation code exist. The stated always-live `demo` ID/seed was not found; routes and WebSocket validate UUID match IDs. |
| M3 — Real-time communication | 🟡 Partially Implemented | Match WebSocket, Redis Pub/Sub, frontend sequence handling, and ball replay exist. Replay covers balls only; concurrency/load latency guarantees are not measured in the repository. |
| M4 — Predictions and leaderboard | ⚪ Not Verified | Prediction APIs, UI, persistence, scoring, and leaderboard code exist. End-to-end user scoring behavior was not run during this documentation pass. |
| M5 — Fan chat | ⚪ Not Verified | Persistent chat, page history, live events, moderation, and rate limiting code exist. Runtime moderation/rate-limit behavior and multi-instance limits were not tested. |
| M6 — AI features | ⚪ Not Verified | Commentary, Ask the Match, and innings-summary integrations are present. They require external model credentials and were not exercised against OpenAI here. |
| M7 — Product quality | 🟡 Partially Implemented | Responsive pages, loading/error/empty states, and admin workflows are present. There is no frontend automated test suite or committed accessibility/performance evidence. |
| G1 — Redis multi-instance event distribution | 🟡 Partially Implemented | Redis Pub/Sub and a Redis subscriber feed local WebSocket sessions. Multi-instance deployment and load behavior are not verified; Pub/Sub is not durable replay storage. |
| G2 — AI innings summary | ⚪ Not Verified | Generated summaries are persisted, exposed through GET, and broadcast live; model execution and client integration were not runtime-tested here. |
| Bonus — Wicket push notifications | ⚪ Not Verified | FCM token registration, service worker, and backend consumer are present. Actual browser delivery was not verified; see notification limitation below. |
| Bonus — PWA offline scorecard | 🔴 Not Implemented | No PWA manifest/offline caching implementation was found. The Firebase messaging worker is not an offline PWA strategy. |
| Bonus — Voice Ask the Match | 🔴 Not Implemented | No speech input/output implementation was found. |

## Known limitations and follow-up work

### Verified limitations

- No screenshot assets, separate architecture document, deployment URL, license file, Docker Compose file, or migration framework was found.
- The development profile uses Hibernate schema `update`; production schema changes should use a reviewed migration process.
- Ball replay is persisted and sequence-based; other WebSocket event types do not share that replay mechanism. Chat and AI innings summaries have GET history endpoints; commentary does not have a GET endpoint in the inspected API.
- The in-memory chat limiter is per backend process, so it does not coordinate across multiple instances.
- The wicket notification consumer currently loads all registered push subscriptions for each wicket event; notifications are not scoped to match subscriptions or user preferences in that consumer.
- Match start publishes a `MatchStartedEvent`, whose listener starts automatic simulation. This currently happens after a normal admin start as well as a scheduled auto-start. Confirm that this matches the intended meaning of “manual” versus “automatic” operation before relying on that distinction.
- Firebase Admin uses Application Default Credentials and external Firebase configuration; delivery and credential rotation need deployment-specific setup.
- CORS currently allows only the local Vite origin. The WebSocket handshake is public and has permissive origin patterns in the inspected code; review both before production deployment.
- No load/performance evidence establishes 50 concurrent clients, sub-second delivery, long-term availability, or production-scale behavior.

### Practical follow-up

- Add integration tests for authentication, delivery processing, simulator transitions, AI/event pipelines, and FCM registration/delivery.
- Add bounded/durable replay or an explicit recovery contract for non-ball events if those histories must be restored after reconnect.
- Scope push subscriptions and rate limits to product requirements and a shared store where multi-instance behavior is required.
- Add deployment configuration, health/readiness checks for required services, secrets management, metrics, and tracing.
- Add database migrations and an operational backup/restore plan.
- Measure WebSocket fan-out, replay size, AI queue latency, and frontend behavior at expected audience sizes.

## Contributing

1. Fork the repository and create a focused branch from `master`.
2. Keep changes scoped to the relevant frontend or backend directory.
3. Add or update tests for behavior changes where coverage exists.
4. Run frontend lint/build and backend Maven tests for the area changed.
5. Open a pull request with the change summary, verification performed, configuration requirements, and known limitations.

## License and acknowledgements

No repository license file was found. Until a license is added by the project owner, reuse and redistribution permissions are not specified. The implementation uses the libraries listed in the manifests; their licenses remain those of their respective projects.
