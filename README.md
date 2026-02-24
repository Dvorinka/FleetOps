# FleetOps

<img src="scorecard.png" width="100%">

FleetOps is an enterprise-ready Asset & Reservation Management System built with:

- Spring Boot (Java)
- PostgreSQL
- React
- TailwindCSS
- Docker

## ✨ Features

- JWT Authentication
- Role-Based Access Control (ADMIN / MANAGER / EMPLOYEE)
- Asset Management
- Reservation Workflow with Approval
- Audit Logging
- Modern SaaS UI (White Mode)
- Dockerized setup

## 🚀 Getting Started

### 1. Clone repository

```bash
git clone <repository-url>
cd fleetops
```

### 2. Setup environment

Copy environment file:

```bash
cp .env.example .env
```

Edit values if needed.

### 3. Run with Docker

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Database: localhost:5432

## 🔐 Default Roles

- ADMIN
- MANAGER
- EMPLOYEE

## 🎨 UI Design

- Main background: white
- Element background: #f2f2f2
- Borders: #f0502333
- Highlight: #f05023
- Button background: #f050231f
- Font: Inter
- Font color on white: #2e2e2e

## 📦 Tech Stack

### Backend:
- Java 17+
- Spring Boot
- Spring Security
- JPA / Hibernate
- PostgreSQL

### Frontend:
- React
- TypeScript
- TailwindCSS
- Vite

## 🐳 Dockerized Services

- frontend
- backend
- postgres

## 📈 Future Improvements

- Email Notifications
- Analytics Dashboard
- Soft Deletes
- OpenAPI Documentation
- Integration Tests
