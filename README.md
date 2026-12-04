# Alumora — Smart Alumni Networking Platform

A microservices-based platform connecting students and alumni for mentorship,
career guidance, and professional networking. Built for a real institutional
deployment (alongside Gujarat Vidyapith) — see `docs/architecture.md` for the
full design rationale.

## Services

| Service | Port | Responsibility |
|---|---|---|
| eureka-server | 8761 | Service registry |
| api-gateway | 8080 | Single entry point, JWT edge validation, routing |
| auth-service | 8081 | Registration, login, JWT issuance/refresh, password reset |
| student-service | 8082 | Student profiles, resume, search |
| alumni-service | 8083 | Alumni profiles, verification |
| connection-service | 8084 | Connection requests / graph |
| chat-service | 8085 | Real-time messaging (WebSocket) |
| community-service | 8086 | Posts, comments, likes, discussions |
| event-service | 8087 | Events, registrations |
| notification-service | 8088 | In-app + email notifications |
| admin-service | 8089 | Moderation, verification queue, analytics |
| frontend | 3000 | React app |

Each backend service owns its own MySQL schema (`alumora_<service>`) — no
cross-schema joins; cross-service reads go through REST/Feign only.

## Prerequisites

- JDK 17
- Maven 3.9+
- Docker Desktop (for `docker-compose up`) **or** a local MySQL 8 instance
- Node 18+ (frontend)

## First-time setup

```bash
cp .env.example .env            # fill in real values (never commit .env)
bash scripts/generate-jwt-keys.sh   # generates the RSA keypair used to sign/verify JWTs
docker-compose up --build
```

## Status

All 9 backend services, the gateway, service registry, and the full React
frontend are implemented (Phases 1-12 of `docs/architecture.md`'s
implementation order) — auth, profiles, connections, real-time chat,
community posts/discussions, events, email notifications, and an admin
console. Frontend was verified in a real browser at every phase (zero
console errors across all 22 routes). The backend has not yet been compiled
or run anywhere — this environment has no JDK/Maven — so **a real build is
the next step**, followed by the QA/performance/security passes
(Phases 13-15, not yet started). See `docs/architecture.md` for the full
phase-by-phase log, including two real integration bugs it documents
finding and fixing along the way.
