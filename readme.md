# Safari - Premium Ride-Hailing Platform

[![Next.js](https://img.shields.io/badge/Next.js-15+-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.0-6DB33F?style=flat-square&logo=spring-boot)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)

**Safari** (meaning "Journey") is a production-grade, high-fidelity ride-hailing application designed to provide a premium user experience similar to industry leaders like Uber. Built with a modern tech stack, it features a seamless booking flow, a robust administrative dashboard, and a secure micro-architecture for handling payments and ride management.

---

## 🚀 Overview

Safar addresses the need for a reliable, modern, and aesthetically pleasing ride-booking system. It bridges the gap between complex backend logistics (cab management, driver assignment, fare calculation) and a fluid, interactive frontend.

- **Problem Solved:** Simplifies the process of finding and booking rides with transparent pricing and real-time feedback.
- **Target Users:** Urban commuters looking for reliable transport and administrators managing a fleet of drivers.

---

## ✨ Features

- **Seamless Booking Flow:** Intelligent location selection, distance calculation, and real-time ride-matching simulation.
- **Premium Fleet Options:** Multiple car tiers (Go, XL, Premier) with dynamic pricing based on distance and vehicle type.
- **Admin Dashboard:** Comprehensive management of users, drivers, and vehicles with role-based access control (RBAC).
- **Integrated Wallet System:** Secure wallet for cashless transactions with transaction history.
- **Micro-Service Ready Architecture:** Logical separation of authentication, payment, and core booking logic.
- **Modern UI/UX:** Built with Framer Motion for smooth transitions, Lucide icons, and a sleek "glassmorphism" aesthetic.

---

## 🛠 Tech Stack

### Frontend
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **State Management:** Zustand
- **Icons:** Lucide React
- **API Client:** Axios

### Backend
- **Framework:** Spring Boot 3.4.0
- **Language:** Java 21
- **Security:** Spring Security + JWT (JSON Web Token)
- **Database:** PostgreSQL (Hosted on Neon)
- **ORM:** Spring Data JPA
- **API Docs:** Springdoc OpenAPI (Swagger)
- **Boilerplate:** Lombok

---

## 🏗 Architecture

The project follows a distributed architecture pattern, ensuring scalability and security:

```mermaid
graph TD
    User((User))
    Admin((Admin))
    
    subgraph "Frontend (Next.js)"
        UI[UI Components / Pages]
        Store[Zustand State]
        Services[API Services / Axios]
    end
    
    subgraph "Backend (Spring Boot)"
        Auth[Security / JWT]
        Core[Cab Management Logic]
        Payment[Payment / Wallet Service]
    end
    
    Database[(PostgreSQL)]
    
    User <--> UI
    Admin <--> UI
    UI <--> Store
    UI <--> Services
    Services <--> Auth
    Auth <--> Core
    Auth <--> Payment
    Core <--> Database
    Payment <--> Database
```

1.  **Frontend (Client):** A server-side rendered (SSR) Next.js application that communicates with the backend via REST APIs.
2.  **Core Backend (CabManagementSystem):** Handles business logic for bookings, user profiles, and fleet management.
3.  **Security Layer:** JWT-based stateless authentication ensures secure communication between the client and server.
4.  **Database:** A relational PostgreSQL schema managing complex relationships between Users, Drivers, Cabs, Bookings, and Wallets.

---

## 📦 Project Structure

```text
Safar-main/
├── backend/                # Spring Boot Microservice
│   ├── src/main/java/      # Business logic, Controllers, Entities
│   ├── pom.xml             # Backend dependencies
│   └── application.properties # Database & Security config
├── client/                 # Next.js Frontend
│   ├── src/app/            # App Router (Pages & Layouts)
│   ├── src/components/     # Reusable UI components
│   ├── src/services/       # API integration layer
│   ├── src/store/          # Zustand global state
│   └── package.json        # Frontend dependencies
├── ml-service/              # FastAPI Fare Prediction Microservice
│   ├── app.py               # /predict endpoint (fare prediction + SHAP explainability)
│   ├── Cab Services ML/     # Training notebooks, preprocessing, trained model
│   └── requirements.txt     # Python dependencies
└── ref.md                  # Documentation & references
```

---

## 🔧 Installation

### Prerequisites
- **JDK 21** or higher
- **Node.js 18** or higher
- **Maven 3.8+**
- **PostgreSQL** instance (Local or Cloud)

### Backend Setup
1. Navigate to the `backend` directory.
2. Update `src/main/resources/application.properties` with your PostgreSQL credentials.
3. Build and run:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```
   *The backend will start at `http://localhost:8888`.*

### Frontend Setup
1. Navigate to the `client` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The frontend will start at `http://localhost:3000`.*

### ML Service Setup
1. Navigate to the `ml-service` directory.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the API:
   ```bash
   python app.py
   ```
   *The fare prediction API will start at `http://localhost:8000` (see `/predict`).*

---

## 🚦 Usage

1.  **Authentication:** Register as a new user or login with existing credentials.
2.  **Booking a Ride:**
    - Enter "Pickup" and "Dropoff" locations on the dashboard.
    - Click "See Prices" to view available ride tiers.
    - Select a ride (Go, XL, or Premier) and confirm.
3.  **Admin Access:**
    - Log in with an admin account (Role: `ROLE_ADMIN`).
    - Access the `/admin/users` or `/admin/add-driver` routes to manage the system.
4.  **Wallet:** Navigate to the profile section to top up your wallet and view transaction history.

---

## ⚙️ Configuration

| Variable | Description | Default |
| :--- | :--- | :--- |
| `server.port` | Backend server port | `8888` |
| `spring.datasource.url` | PostgreSQL JDBC URL | `jdbc:postgresql://...` |
| `server.servlet.context-path` | API versioning prefix | `/api/v1` |
| `JWT_SECRET` | Secret key for token signing | *Required* |

---

## 🧪 Testing

### Backend
Run the Maven test suite:
```bash
mvn test
```

### Frontend
Check for linting errors:
```bash
npm run lint
```

---

## 📈 Performance & Optimization Notes

- **Optimistic UI:** Used in the booking flow to provide immediate feedback during driver matching.
- **State Persistence:** Zustand is configured to handle session persistence for authenticated users.
- **Responsive Layout:** Optimized for mobile, tablet, and desktop viewports using Tailwind's grid system.
- **Lazy Loading:** Next.js components are dynamically imported where necessary to reduce initial bundle size.

---

## 🗺 Roadmap

- [ ] **Real-time Tracking:** Integration with Google Maps API for live driver tracking.
- [ ] **Push Notifications:** WebSockets integration for ride status updates.
- [ ] **Multi-factor Auth:** Enhance security with SMS/Email OTP.
- [ ] **Dockerization:** Add `Dockerfile` and `docker-compose.yml` for simplified deployment.

---

## 🤝 Contributing

1. Fork the Project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

*Developed by Antigravity AI for the Safar Project.*