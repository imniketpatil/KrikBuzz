# Krikbuzz Live — Architecture

This document describes the application architecture, production deployment, real-time event pipeline, data model, technology decisions, and engineering roadmap for continued product development.

## 1. System goals

- Deliver live match updates to connected fans.
- Persist deliveries and replay missed balls after reconnect.
- Distribute events across multiple backend instances using Redis Pub/Sub.
- Keep slow AI and notification work off the critical scoring path.
- Support predictions, leaderboard, fan chat, Ask the Match, AI innings summaries, and wicket push notifications.
- Support admin-controlled match setup and simulation.

## 2. Production deployment

| Component | Provider | Resource |
|---|---|---|
| Frontend | Vercel | https://krikbuzz-frontend-one.vercel.app/ |
| Backend | Render | https://krikbuzz-backend-awc4.onrender.com |
| Health endpoint | Render | https://krikbuzz-backend-awc4.onrender.com/api/health |
| PostgreSQL | Neon | Production database |
| Redis | Upstash | Redis connection and event distribution |
| RabbitMQ | CloudAMQP | Asynchronous message broker |
| Push notifications | Firebase | Firebase Cloud Messaging |

### Free-tier availability

The Render backend runs on a free tier that may sleep after inactivity. An external uptime bot calls `/api/health` every five minutes to reduce the chance of idle sleep. This is a best-effort keep-awake measure, not an uptime SLA. It cannot guarantee that the service will never sleep/restart or that WebSocket sessions, the simulator, and background consumers will run continuously. Recovery and reconnect behavior remain important.

## 3. High-level architecture

```mermaid
flowchart TB
    Fan[Fan browser]
    Admin[Admin browser]
    Frontend[React + Vite on Vercel]
    API[Spring Boot REST API]
    WSHub[Spring WebSocket hub]
    DB[(PostgreSQL / Neon)]
    Redis[(Redis Pub/Sub / Upstash)]
    Rabbit[(RabbitMQ / CloudAMQP)]
    AI[Spring AI + OpenAI]
    Firebase[Firebase Cloud Messaging]

    Fan --> Frontend
    Admin --> Frontend
    Frontend -->|HTTPS REST + JWT| API
    Frontend <-->|WSS match events| WSHub
    API --> DB
    API -->|after-commit events| Redis
    Redis --> WSHub
    API -->|asynchronous work| Rabbit
    Rabbit --> AI
    AI --> DB
    AI -->|generated events| Redis
    Rabbit -->|wicket notification jobs| Firebase
    Firebase -->|push| Fan
```

## 4. Technology responsibilities

| Technology | Responsibility |
|---|---|
| React + Vite | Mobile-first UI and feature modules |
| TanStack Query | Server-state fetching, caching, and invalidation |
| Axios | REST client and JWT request handling |
| Zustand | Shared client-side UI state |
| Spring Boot | REST API, business rules, authentication, event orchestration |
| Spring Security + JWT | Stateless authentication and role authorization |
| PostgreSQL | Durable source of truth for application records |
| Redis Pub/Sub | Cross-instance event distribution to WebSocket hubs |
| Spring WebSocket | Live event delivery to browser sessions |
| RabbitMQ | Asynchronous processing and workload decoupling |
| Spring AI + OpenAI | Commentary, Q&A, moderation, and innings summaries |
| Firebase Cloud Messaging | Wicket push notification delivery |

## 5. Backend component map

The backend root package is `com.krikbuzz`.

| Package | Responsibility |
|---|---|
| `auth` | Signup, login, JWT, user details, authentication filters |
| `match` | Match lifecycle, delivery processing, score/state, simulation |
| `team` | Team management |
| `player` | Player management |
| `prediction` | Prediction submission, locking/scoring, leaderboard |
| `chat` | Chat persistence, rate limiting, moderation |
| `ai` | Commentary, Ask the Match, innings summaries |
| `realtime` | Event envelopes and Redis publish/subscribe |
| `websocket` | WebSocket endpoint, sessions, subscriptions, fan-out |
| `notification` | FCM token registration and notification processing |
| `common` | Shared DTOs, API responses, exception handling |
| `config` | Security, CORS, Firebase, Redis, RabbitMQ configuration |

## 6. Important event flows

### 6.1 Delivery fan-out to fans on multiple instances

```mermaid
sequenceDiagram
    participant Source as Admin or simulator
    participant API as Spring Boot instance B
    participant DB as PostgreSQL
    participant Redis as Redis Pub/Sub
    participant HubA as WebSocket hub A
    participant HubB as WebSocket hub B
    participant Fans as Fans connected to both instances

    Source->>API: Submit delivery
    API->>DB: Persist ball and updated state
    DB-->>API: Transaction commits
    API->>Redis: Publish committed ball event
    Redis-->>HubA: Deliver to subscriber
    Redis-->>HubB: Deliver to subscriber
    HubA-->>Fans: Broadcast to local sessions
    HubB-->>Fans: Broadcast to local sessions
```

**Why Redis Pub/Sub is important:** with multiple backend instances, the instance processing a delivery may not be the instance holding a particular fan's WebSocket connection. The processing instance publishes the committed event to Redis. Every subscribed instance receives it and broadcasts to its own local sessions for that match. This is the foundation for horizontal event fan-out.

Redis Pub/Sub provides low-latency event distribution between connected backend instances. PostgreSQL provides durable ball storage and sequence-based replay, giving the system a clear separation between live event fan-out and match history.

### 6.2 Reconnect and ball replay

```mermaid
sequenceDiagram
    participant Client
    participant WS as WebSocket endpoint
    participant DB as PostgreSQL
    Client->>WS: Connect with matchId and since=lastSeq
    WS->>DB: Find balls where seq > lastSeq
    DB-->>WS: Return balls ordered by sequence
    WS-->>Client: Replay missed balls in order
    WS-->>Client: Continue live event delivery
```

The sequence cursor supports recovery of ball events. PostgreSQL stores the ball history, while Redis Pub/Sub distributes newly committed events to connected backend instances.

### 6.3 AI commentary and innings summary

```mermaid
flowchart LR
    Ball[Committed delivery] --> Rabbit[RabbitMQ]
    Rabbit --> Commentary[Commentary consumer]
    Commentary --> Model[OpenAI via Spring AI]
    Model --> CommentaryDB[(PostgreSQL)]
    CommentaryDB --> Redis[Redis event publish]
    Redis --> WS[WebSocket hubs]
    End[Innings completion] --> SummaryQueue[RabbitMQ]
    SummaryQueue --> SummaryConsumer[Summary consumer]
    SummaryConsumer --> Stats[Derive innings statistics]
    Stats --> Model
    Model --> SummaryDB[(PostgreSQL)]
    SummaryDB --> Redis
```

The live scoring path should not wait for AI generation. Consumers derive prompts from match facts, generate output asynchronously, persist it, and publish a live event.

### 6.4 Wicket push notifications

```mermaid
sequenceDiagram
    participant Match as Match processing
    participant Rabbit as RabbitMQ
    participant Consumer as Notification consumer
    participant DB as PostgreSQL
    participant FCM as Firebase Admin / FCM
    participant Browser as Fan browser
    Match->>Rabbit: Publish wicket notification work
    Rabbit->>Consumer: Consume notification job
    Consumer->>DB: Load registered device tokens
    DB-->>Consumer: Return tokens
    Consumer->>FCM: Send push notification
    FCM-->>Browser: Deliver notification
```

The browser obtains an FCM token through the Firebase Web SDK and registers it with the backend. The backend uses Firebase Admin credentials to send push messages. Store Firebase service-account JSON and private keys in secure deployment secret storage.

## 7. Data ownership

| Data | Storage / role |
|---|---|
| Users and roles | PostgreSQL |
| Teams and players | PostgreSQL |
| Matches and match state | PostgreSQL |
| Deliveries and ball sequence | PostgreSQL |
| Predictions and scores | PostgreSQL |
| Chat messages | PostgreSQL |
| AI commentary and innings summaries | PostgreSQL |
| FCM device tokens | PostgreSQL |
| Live event distribution | Redis Pub/Sub |
| Asynchronous work queues | RabbitMQ |
| Connected client sessions | In-memory WebSocket session state per backend instance |

### 7.1 Entity relationship model

The following ER diagram summarizes the principal application entities and their relationships.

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

Primary identifiers use UUIDs. Ball records use a per-match sequence, with a unique `(match_id, seq)` constraint to preserve ordering. Predictions use a uniqueness constraint for `(user_id, match_id, innings, over_number)`. AI commentary is associated with a match and ball sequence, and AI innings summaries are associated with a match and innings.

### 7.2 Architectural decisions and trade-offs

| Decision | Why it fits Krikbuzz Live | Trade-off |
|---|---|---|
| PostgreSQL as the system of record | Stores users, matches, deliveries, predictions, chat, AI outputs, and notification subscriptions in a relational data model. | Relational writes and queries are handled by the database; live fan-out is delegated to the event layer. |
| Redis Pub/Sub for live event distribution | Provides low-latency distribution of committed match events to WebSocket hubs across backend instances. | Pub/Sub is optimized for live distribution; PostgreSQL remains the durable source for ball replay. |
| RabbitMQ for asynchronous workflows | Separates AI generation, prediction scoring, and notification processing from the live scoring request path. | Consumers process queued work independently, so generated commentary and notifications can arrive after the original delivery event. |
| WebSockets for live match updates and REST for resource operations | WebSockets deliver ongoing match events, while REST supports signup, login, match queries, predictions, chat history, and administration. | The client maintains a live connection and uses the ball sequence cursor to resume missed ball events. |
| Spring AI with OpenAI | Integrates commentary, match-specific Q&A, moderation, and innings summaries into the Spring Boot backend. | AI generation depends on an external model service and is handled asynchronously where appropriate. |
| Vercel and Render with managed data services | Provides a straightforward deployment path for the React frontend, Spring Boot API, database, cache, broker, and push delivery. | Free-tier resources are useful for a hosted demonstration, with the option to move to always-on resources as traffic and operational needs grow. |

## 8. Security model

- Signup and login are public endpoints.
- Passwords are hashed with BCrypt.
- The backend issues signed JWTs.
- Authenticated frontend requests send `Authorization: Bearer <token>`.
- FAN and ADMIN roles are enforced by Spring Security.
- Administrative match setup and simulation writes require ADMIN access.
- CORS explicitly allows the deployed Vercel origin and local development origin.
- WebSocket origin and authentication policies are part of the application's security configuration and ongoing review process.
- Secrets are managed through deployment environment variables and secure secret files.

## 9. Frontend feature layout

| Feature module | Responsibility |
|---|---|
| `admin` | Admin dashboard and match operations |
| `ask-match` | Match-specific AI Q&A |
| `auth` | Signup, login, session management |
| `chat` | Match chat and history |
| `commentary` | Live AI commentary |
| `innings-summary` | AI innings summary display |
| `matches` | Match centre, scorecards, WebSocket synchronization |
| `notifications` | Permission and FCM token registration |
| `predictions` | Prediction form and leaderboard |

## 10. Engineering roadmap

The core product features are implemented. The following roadmap describes planned engineering enhancements across quality, maintainability, automation, and production operations.

### Priority 1 — API contract tests
- [ ] Document request fields, response schemas, status codes, and access requirements for each API.
- [ ] Add MockMvc tests for health, signup, login, match listing, delivery submission, predictions, chat, Ask the Match, and notification registration.
- [ ] Test successful, invalid, unauthenticated, and forbidden requests.
- [ ] Verify response shapes expected by the frontend.
- [ ] Add WebSocket protocol tests for event type, sequence, ordering, and reconnect cursor behavior.
- [ ] Run contract tests automatically in CI for every pull request.

**Acceptance:** tests fail when an API response schema or access rule changes unexpectedly.

### Priority 2 — Backend unit and integration tests
- [ ] Test delivery scoring, legal-ball/over calculation, innings transitions, and run-rate calculations.
- [ ] Test simulator start/stop, including stopping when a match is deleted or is no longer LIVE.
- [ ] Test prediction locking, duplicate prevention, scoring, and leaderboard ranking.
- [ ] Test chat rate limiting and moderation outcomes.
- [ ] Test JWT parsing, expiry, invalid tokens, and role authorization.
- [ ] Test after-commit event publishing and RabbitMQ consumer behavior.
- [ ] Test Redis publishing/subscription and WebSocket fan-out across separate instances.
- [ ] Test FCM registration, unregistering, invalid-token handling, and dispatch with mocked Firebase clients.
- [ ] Add Testcontainers integration tests for PostgreSQL, Redis, and RabbitMQ where practical.

**Acceptance:** critical business rules have deterministic automated tests; external services are isolated or mocked in tests.

### Priority 3 — Frontend tests and UX
- [ ] Add a frontend test runner and React Testing Library.
- [ ] Test signup/login validation and session restoration.
- [ ] Test match filters, scorecards, predictions, leaderboard, chat, and Ask the Match.
- [ ] Test WebSocket reconnect, duplicate event handling, and sequence-gap recovery.
- [ ] Test notification permission and token registration states.
- [ ] Audit keyboard navigation, accessible labels, focus states, and screen-reader announcements.
- [ ] Review mobile layouts at phone, tablet, and desktop widths.
- [ ] Verify loading, empty, offline, reconnecting, success, and failure states.
- [ ] Add end-to-end browser tests for the fan journey and admin match setup.

**Acceptance:** core user journeys have repeatable automated coverage and remain usable during loading, reconnect, and failure states.

### Priority 4 — Documentation
- [ ] Keep README setup instructions aligned with actual environment variables and scripts.
- [ ] Document API request/response examples and role requirements.
- [ ] Document WebSocket event schemas and reconnect behavior.
- [ ] Add an architecture decision record for Redis Pub/Sub versus RabbitMQ responsibilities.
- [ ] Add deployment and rollback instructions for Vercel, Render, Neon, Upstash, CloudAMQP, and Firebase.
- [ ] Add secrets rotation and incident-response guidance.
- [ ] Add sanitized screenshots/GIFs of key workflows.
- [ ] Document safe ADMIN account provisioning without public role escalation.

**Acceptance:** a new developer can run, understand, and deploy the project using repository documentation.

### Priority 5 — Git commits and CI workflow
- [ ] Use focused commits with clear messages and one logical change per commit.
- [ ] Keep frontend and backend changes independently reviewable where practical.
- [ ] Add GitHub Actions for backend tests, frontend lint, and frontend production build.
- [ ] Require CI checks to pass before merging pull requests.
- [ ] Add pull-request templates for purpose, implementation, tests, and UI screenshots.
- [ ] Tag stable releases and maintain a changelog.

**Acceptance:** pull requests have reproducible automated checks and traceable implementation history.

### Priority 6 — Production observability and resilience
- [ ] Add structured logs with match ID, ball sequence, event type, and correlation ID; never log credentials or JWTs.
- [ ] Add metrics for WebSocket connections, event fan-out latency, Redis failures, RabbitMQ queue depth, consumer failures, and AI processing latency.
- [ ] Add readiness checks for PostgreSQL, Redis, and RabbitMQ separately from basic liveness.
- [ ] Verify behavior after backend restarts and Redis/RabbitMQ reconnects.
- [ ] Add dead-letter handling and retry policies for failed asynchronous jobs.
- [ ] Measure fan-out latency with multiple backend instances and a 50-client test.
- [ ] Document free-tier limits and a migration plan if always-on operation is required.

**Acceptance:** operators can identify unhealthy dependencies and diagnose delayed or failed events using logs and metrics.

### Priority 7 — Data and event reliability
- [ ] Introduce Flyway or Liquibase migrations instead of relying only on Hibernate schema auto-update.
- [ ] Define retention/cleanup policies for stale FCM tokens and transient records.
- [ ] Review push subscription scoping and user notification preferences.
- [ ] Decide whether chat/commentary/summary need persisted replay cursors in addition to REST history.
- [ ] Review idempotency for RabbitMQ consumers and duplicate event delivery.
- [ ] Add database backup and restore documentation.

**Acceptance:** schema changes are versioned, consumers tolerate retries, and recovery behavior is explicit for important event types.

## 11. Performance and scale validation

The following validation plan provides a repeatable way to measure horizontal event distribution, responsiveness, and recovery behavior:
- [ ] 50 simultaneous WebSocket clients connected to the same match.
- [ ] Ball delivery latency from committed database write to client receipt.
- [ ] Reconnect replay correctness after clients miss multiple balls.
- [ ] Two or more backend instances receiving the same Redis-published event.
- [ ] RabbitMQ throughput and queue recovery after restart.
- [ ] AI queue latency during bursts of deliveries.
- [ ] Behavior when Redis, RabbitMQ, or PostgreSQL is temporarily unavailable.

Record the environment, duration, client count, p50/p95/p99 latency, observed results, and exact commit. These measurements provide a clear baseline for progress toward the one-second delivery target with 50 concurrent clients.

## 12. Recommended implementation sequence

1. API contract tests.
2. Backend unit tests for scoring, simulator, predictions, and authorization.
3. Redis/WebSocket and RabbitMQ integration tests.
4. FCM notification tests.
5. Frontend component and end-to-end tests.
6. Accessibility and responsive UX audit.
7. CI workflow and commit/PR conventions.
8. Observability, migrations, and recovery hardening.
9. Multi-instance load testing and a recorded performance report.

## 13. Definition of done

A change is complete when its acceptance criteria are met, relevant tests are added and pass, frontend lint/build and backend tests pass, documentation is updated, secrets are protected, the change is committed with a clear message, and production behavior is verified when deployment is affected.
