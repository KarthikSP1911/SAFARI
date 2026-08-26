# Safari — Premium Ride-Hailing Platform

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.0-6DB33F?style=flat-square&logo=spring-boot)](https://spring.io/projects/spring-boot)
[![FastAPI](https://img.shields.io/badge/FastAPI-ML_Service-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square)](#license)

**Safari** is a full-stack ride-hailing platform in the spirit of Uber/Ola — a Next.js client, a Spring Boot backend, and a FastAPI microservice that predicts ride fares with explainable ML. It covers the full loop: search a route, get an AI-priced quote with a transparent fare breakdown, book, pay, and manage the fleet from an admin dashboard.

---

## Overview

Safari bridges rider-facing UX with the backend logistics of a cab platform — driver matching, fare calculation, wallet payments, and fleet administration — behind a secure, role-aware API.

- **Problem solved:** end-to-end ride booking with transparent, model-explained pricing and role-based fleet management, instead of a static fare table.
- **Target users:** riders booking cabs, and admins managing drivers, vehicles, and users.
- **What makes it different:** fares aren't just `distance × rate` — a dedicated ML service predicts the fare and returns a [SHAP](https://github.com/shap/shap) explanation (which factors pushed the price up or down), rendered directly in the booking UI.

---

## Key Features

- **AI Fare Prediction + Explainability** — a trained regression model predicts fare per ride, with a live SHAP breakdown showing exactly which factors (distance, surge, time of day, vehicle type, etc.) drove the price.
- **Seamless Booking Flow** — pickup/dropoff selection, live per-tier pricing (Go / XL / Premier), and a booking → checkout → confirmation flow.
- **Wallet System** — cashless in-app wallet with balance, top-up, and transaction history, integrated into checkout.
- **Admin Dashboard** — manage users and drivers (add/edit/delete), with role-based access control (`ROLE_USER` / `ROLE_ADMIN`) enforced on both the API and the UI.
- **JWT Authentication** — stateless auth with signed tokens, ownership checks on every booking action (a user can only see/modify their own bookings; admins can manage all).
- **Card Payments** — validated card checkout flow with a mock payment/wallet-processing service.
- **Modern UI** — Next.js App Router, Tailwind CSS, and Framer Motion for a smooth, animated booking experience.

---

## Tech Stack

### Frontend (`client/`)
| | |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| State | Zustand |
| Icons | Lucide React |
| HTTP client | Axios |

### Backend (`backend/`)
| | |
|---|---|
| Framework | Spring Boot 3.4 |
| Language | Java 21 |
| Security | Spring Security + JWT (JJWT) |
| Persistence | Spring Data JPA / Hibernate |
| Database | PostgreSQL |
| Validation | Jakarta Bean Validation |
| API docs | springdoc-openapi (Swagger UI) |
| Boilerplate | Lombok |

### ML Service (`ml-service/`)
| | |
|---|---|
| Framework | FastAPI + Uvicorn |
| Language | Python |
| Model | scikit-learn regression pipeline (`joblib`) |
| Explainability | SHAP |
| Data | pandas / numpy |

---

## Architecture

```mermaid
graph TD
    User((Rider))
    Admin((Admin))

    subgraph "Frontend — Next.js"
        UI[Pages / Components]
        Store[Zustand State]
        Services[API Services — Axios]
    end

    subgraph "Backend — Spring Boot"
        Auth[JWT Auth / Security Filter Chain]
        Core[Booking / Driver / User Services]
        Payment[Wallet & Payment Service]
    end

    subgraph "ML Service — FastAPI"
        Predict[/predict endpoint/]
        Model[Trained Fare Model + SHAP Explainer]
    end

    DB[(PostgreSQL)]

    User <--> UI
    Admin <--> UI
    UI <--> Store
    UI <--> Services
    Services -->|REST, JWT| Auth
    Services -->|fare prediction| Predict
    Auth <--> Core
    Auth <--> Payment
    Predict <--> Model
    Core <--> DB
    Payment <--> DB
```

1. **Client** — server-rendered Next.js app; calls the Spring Boot API for auth/bookings/wallet and the FastAPI service directly for fare prediction.
2. **Backend** — owns business logic (bookings, drivers, users, wallet) and enforces authorization: JWT-based stateless auth, with per-request ownership checks so users can't act on each other's data.
3. **ML Service** — stateless FastAPI microservice; loads a pre-trained pipeline once at startup and serves `/predict`, returning a fare plus a ranked SHAP feature-contribution breakdown.
4. **Database** — a single PostgreSQL instance holding Users, Drivers, Cars, CabBookings, Wallets, and Transactions.

---

## Project Structure

```text
Safari-main/
├── backend/                     # Spring Boot API
│   ├── src/main/java/com/safari/
│   │   ├── controller/          # REST endpoints
│   │   ├── service/ + serviceImpl/  # Business logic
│   │   ├── repository/          # Spring Data JPA repositories
│   │   ├── entity/              # JPA entities
│   │   ├── config/              # Security config, JWT filters/util
│   │   └── exceptions/          # Custom exceptions + global handler
│   ├── src/main/resources/
│   │   ├── application.properties            # local config (gitignored — has secrets)
│   │   └── application.properties.example    # template, safe to commit
│   └── pom.xml
├── client/                      # Next.js frontend
│   ├── src/app/                 # App Router pages (book, checkout, auth, admin, profile...)
│   ├── src/components/          # Reusable UI (booking, shared, ui)
│   ├── src/services/            # API integration layer
│   ├── src/store/                # Zustand global state
│   └── src/lib/                 # Axios clients, error/currency helpers
├── ml-service/                  # FastAPI fare-prediction microservice
│   ├── app.py                   # /predict endpoint (fare + SHAP explanation)
│   ├── Cab Services ML/         # Training notebooks, preprocessing, trained model artifacts
│   └── requirements.txt
└── ref.md                       # Additional design/reference notes
```

---

## Getting Started

### Prerequisites
- **JDK 21+**
- **Node.js 18+**
- **Python 3.10+**
- **Maven 3.8+** (or use the bundled `./mvnw`)
- **PostgreSQL** instance (local or cloud, e.g. [Neon](https://neon.tech/))

### 1. Backend (`backend/`)
```bash
cd backend
cp src/main/resources/application.properties.example src/main/resources/application.properties
# edit application.properties with your DB credentials and a real JWT secret
./mvnw spring-boot:run
```
Runs at `http://localhost:8888`, API base path `/api/v1`. Swagger UI at `/swagger-ui.html`.

Generate a strong JWT secret:
```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

### 2. ML Service (`ml-service/`)
```bash
cd ml-service
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
Runs at `http://localhost:8000`. Health check at `GET /`, prediction at `POST /predict`.

### 3. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
Runs at `http://localhost:3000`.

---

## Environment Variables

### Backend (`backend/src/main/resources/application.properties`)
| Variable | Description | Default |
|---|---|---|
| `server.port` | API server port | `8888` |
| `server.servlet.context-path` | API path prefix | `/api/v1` |
| `spring.datasource.url` | PostgreSQL JDBC URL | — required |
| `spring.datasource.username` / `password` | DB credentials | — required |
| `jwt.secret` (env: `JWT_SECRET`) | JWT signing secret — **must** be a real random secret in any real deployment, never committed | — required |
| `app.cors.allowed-origins` (env: `CORS_ALLOWED_ORIGINS`) | Comma-separated list of origins allowed to call the API with credentials | `http://localhost:3000` |

> `application.properties` is gitignored on purpose — it holds real DB credentials and the JWT secret. Copy `application.properties.example` and fill in your own values; never commit the real file.

### Frontend (`client/.env.local`)
| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the Spring Boot API | `http://localhost:8888/api/v1` |
| `NEXT_PUBLIC_ML_API_URL` | Base URL of the FastAPI fare-prediction service | `http://localhost:8000` |

---

## Usage

1. **Sign up / log in** — register as a rider; admin accounts are provisioned separately (not self-selectable at signup).
2. **Book a ride** — enter pickup/dropoff, review AI-predicted fares per tier (Go / XL / Premier), expand "AI Priced" on any tier to see its SHAP fare breakdown, then confirm.
3. **Checkout** — pay via card or wallet; the charged amount is always the server-computed booking total, never a client-editable value.
4. **Wallet** — top up and review transaction history from the profile page.
5. **Admin** — log in with a `ROLE_ADMIN` account to manage users and drivers at `/admin/users` and `/drivers`.

---

## Security Notes

- JWT-based stateless auth; tokens are signed with a secret sourced from config/env, never hardcoded.
- Booking endpoints enforce **ownership**: a user can only view/update/cancel/complete their own bookings; admins can act on any.
- CORS is restricted to an explicit origin allow-list (not a wildcard).
- Card PINs are compared via `PasswordEncoder`, never in plaintext.
- Server-side validation (`@Valid` + Bean Validation) on request bodies; the client never dictates a payment amount — the server-fetched booking total is the single source of truth for what gets charged.

This is a portfolio/learning project, not a PCI-compliant payment system — card/payment flows are simulated and should not be used with real payment data.

---

## Testing

**Backend**
```bash
cd backend
./mvnw test
```

**Frontend**
```bash
cd client
npx tsc --noEmit   # type check
npm run lint       # lint
npm run build      # production build
```

---

## Roadmap

- [ ] Real-time driver tracking (Google Maps / geocoding integration — booking distance is currently a placeholder derived from route text, not real geocoded distance)
- [ ] Real payment gateway integration (current wallet top-up/card flow is simulated)
- [ ] WebSocket-based live ride status updates
- [ ] Multi-factor authentication
- [ ] Containerization (`Dockerfile` + `docker-compose.yml`)

---

## Contributing

1. Fork the project
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes
4. Push to your branch and open a pull request

---

## License

Distributed under the MIT License. See `LICENSE` for details.
