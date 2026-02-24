# FleetOps

FleetOps is an enterprise-ready Asset & Reservation Management System built with:

- Spring Boot (Java)
- PostgreSQL
- React
- TailwindCSS
- shadcn/ui
- Docker

## ✨ Features

- JWT Authentication
- Role-Based Access Control (ADMIN / MANAGER / EMPLOYEE)
- Asset Management
- Reservation Workflow with Approval
- Audit Logging
- Modern SaaS UI (White Mode)
- Dockerized setup

---

## 🏗 Architecture

Frontend → React (Vite)  
Backend → Spring Boot REST API  
Database → PostgreSQL  

Layered backend structure:

- controller
- service
- repository
- model
- dto
- security
- exception

---

## 🚀 Getting Started

### 1. Clone repository

```bash
git clone https://github.com/yourusername/fleetops.git
cd fleetops
```

### 2. Setup environment

Copy:

```bash
.env.example → .env
```

Edit values if needed.

### 3. Run with Docker

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Database: localhost:5432

---

## 🔐 Default Roles

- ADMIN
- MANAGER
- EMPLOYEE

---

## 🎨 UI Design

- Main background: white
- Element background: #f2f2f2
- Borders: #f0502333
- Highlight: #f05023
- Button background: #f050231f
- Font: Inter
- Font color on white: #2e2e2e

---

## 🐳 Dockerized Services

- frontend
- backend
- postgres

---

## 📦 Tech Stack

### Backend:

- Java 17+
- Spring Boot
- Spring Security
- JPA / Hibernate
- PostgreSQL

### Frontend:

- React
- TailwindCSS
- shadcn/ui
- UnoCSS

---

## 📈 Future Improvements

- Email Notifications
- Analytics Dashboard
- Soft Deletes
- OpenAPI Documentation
- Unit & Integration Tests

---

## 📄 Configuration Files

### 2️⃣ docker-compose.yml

```yaml
version: "3.9"

services:
  db:
    image: postgres:15
    container_name: fleetops_db
    restart: always
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    container_name: fleetops_backend
    restart: always
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/${POSTGRES_DB}
      SPRING_DATASOURCE_USERNAME: ${POSTGRES_USER}
      SPRING_DATASOURCE_PASSWORD: ${POSTGRES_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
    ports:
      - "8080:8080"
    depends_on:
      - db

  frontend:
    build: ./frontend
    container_name: fleetops_frontend
    restart: always
    environment:
      VITE_API_URL: http://localhost:8080
    ports:
      - "5173:5173"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### 3️⃣ .env.example

```env
# PostgreSQL
POSTGRES_DB=fleetops
POSTGRES_USER=fleetops
POSTGRES_PASSWORD=supersecurepassword

# JWT
JWT_SECRET=verylongrandomsecretkey
```

---

## 🎨 UI/UX Design System (White Mode – Modern SaaS)

### 🎨 Color System

- Primary Highlight: #f05023
- Border: #f0502333
- Button Background: #f050231f
- Main Background: #ffffff
- Element Background: #f2f2f2
- Text Color: #2e2e2e

### 🧠 Design Philosophy

- Minimal
- Clean
- Spacious
- Rounded corners (rounded-xl or rounded-2xl)
- Soft shadows (shadow-sm)
- Clear hierarchy
- No heavy gradients
- White-first UI

### 📦 Layout Structure

```
AppLayout
 ├── Sidebar
 ├── Topbar
 └── MainContent
      ├── PageHeader
      ├── CardGrid
      └── DataTable
```

---

## 🔧 Technical Implementation

### 5️⃣ Tailwind Config Extension

```javascript
// tailwind.config.js

export default {
  theme: {
    extend: {
      colors: {
        primary: "#f05023",
        primarySoft: "#f050231f",
        borderSoft: "#f0502333",
        elementBg: "#f2f2f2",
        textPrimary: "#2e2e2e"
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"]
      }
    }
  }
}
```

### 6️⃣ Global CSS Setup

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

body {
  background-color: #ffffff;
  color: #2e2e2e;
  font-family: 'Inter', sans-serif;
}
```

### 7️⃣ Example Modern Card Component

```jsx
<div className="bg-elementBg border border-borderSoft rounded-2xl p-6 shadow-sm">
  <h2 className="text-lg font-semibold mb-2">Active Reservations</h2>
  <p className="text-3xl font-bold text-primary">24</p>
</div>
```

### 8️⃣ Button Style

```jsx
<button className="bg-primarySoft border border-borderSoft 
                   hover:bg-primary hover:text-white 
                   transition-all duration-200 
                   px-4 py-2 rounded-xl font-medium">
  Create Reservation
</button>
```

Clean. Soft. Professional.

### 9️⃣ Table Style (Enterprise Feel)

```jsx
<table className="w-full border border-borderSoft rounded-xl overflow-hidden">
  <thead className="bg-elementBg">
    <tr>
      <th className="p-3 text-left">Asset</th>
      <th className="p-3 text-left">User</th>
      <th className="p-3 text-left">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr className="border-t border-borderSoft hover:bg-primarySoft">
      <td className="p-3">BMW X5</td>
      <td className="p-3">John Doe</td>
      <td className="p-3 text-primary font-medium">Approved</td>
    </tr>
  </tbody>
</table>
```

---

## 🔥 Final Result Look

- White background
- Soft grey containers
- Thin orange borders
- Soft orange highlights
- Inter font
- Rounded corners
- Clean spacing

It will look like:
- Internal SaaS tool
- Not student project

---

## 📋 API Documentation

### Authentication Endpoints

```http
POST /api/auth/login
POST /api/auth/register
POST /api/auth/refresh
DELETE /api/auth/logout
```

### Asset Management

```http
GET    /api/assets
POST   /api/assets
GET    /api/assets/{id}
PUT    /api/assets/{id}
DELETE /api/assets/{id}
```

### Reservation Management

```http
GET    /api/reservations
POST   /api/reservations
GET    /api/reservations/{id}
PUT    /api/reservations/{id}
DELETE /api/reservations/{id}
POST   /api/reservations/{id}/approve
POST   /api/reservations/{id}/reject
```

### User Management

```http
GET    /api/users
POST   /api/users
GET    /api/users/{id}
PUT    /api/users/{id}
DELETE /api/users/{id}
```

---

## 🔒 Security Implementation

### JWT Token Structure

```json
{
  "sub": "user@example.com",
  "roles": ["EMPLOYEE"],
  "iat": 1640995200,
  "exp": 1641081600
}
```

### Role-Based Access Control

- **ADMIN**: Full access to all resources
- **MANAGER**: Can approve/reject reservations, manage assets
- **EMPLOYEE**: Can create reservations, view own data

### Password Security

- BCrypt hashing with strength 10
- Minimum 8 characters
- Requires uppercase, lowercase, number, and special character

---

## 📊 Database Schema

### Core Tables

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'EMPLOYEE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Assets table
CREATE TABLE assets (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    license_plate VARCHAR(20),
    status VARCHAR(20) DEFAULT 'AVAILABLE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reservations table
CREATE TABLE reservations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    asset_id INTEGER REFERENCES assets(id),
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    purpose TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit log table
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id INTEGER NOT NULL,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🧪 Testing Strategy

### Backend Tests

```bash
# Run all tests
./mvnw test

# Run specific test class
./mvnw test -Dtest=AssetServiceTest

# Run with coverage
./mvnw test jacoco:report
```

### Frontend Tests

```bash
# Run unit tests
npm test

# Run E2E tests
npm run test:e2e

# Run with coverage
npm run test:coverage
```

### Test Coverage Goals

- Unit Tests: 80%+ coverage
- Integration Tests: Core workflows
- E2E Tests: Critical user journeys

---

## 🚀 Deployment Guide

### Production Environment Variables

```env
# Database
POSTGRES_DB=fleetops_prod
POSTGRES_USER=fleetops_user
POSTGRES_PASSWORD=production_secure_password

# JWT
JWT_SECRET=production_very_long_random_secret_key

# Application
SPRING_PROFILES_ACTIVE=prod
SERVER_PORT=8080

# CORS
CORS_ALLOWED_ORIGINS=https://yourdomain.com
```

### Docker Production Deployment

```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml up -d

# Scale services
docker-compose -f docker-compose.prod.yml up -d --scale backend=2

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Health Checks

```yaml
# docker-compose.prod.yml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:8080/actuator/health"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 40s
```

---

## 📈 Monitoring & Logging

### Application Metrics

- Spring Boot Actuator endpoints
- Prometheus metrics integration
- Custom business metrics

### Logging Configuration

```yaml
logging:
  level:
    com.fleetops: INFO
    org.springframework.security: DEBUG
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
  file:
    name: logs/fleetops.log
```

### Audit Trail

All significant actions are logged:
- User authentication
- Asset creation/modification
- Reservation status changes
- Role modifications

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
name: FleetOps CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up JDK 17
        uses: actions/setup-java@v3
        with:
          java-version: '17'
      - name: Run backend tests
        run: ./mvnw test
      - name: Run frontend tests
        run: |
          cd frontend
          npm ci
          npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Deploy to production
        run: |
          docker-compose -f docker-compose.prod.yml up -d
```

---

## 🛠 Development Workflow

### Git Branch Strategy

- `main`: Production-ready code
- `develop`: Integration branch
- `feature/*`: Feature development
- `hotfix/*`: Production fixes

### Code Quality

```bash
# Backend formatting
./mvnw spotless:apply

# Frontend linting
npm run lint
npm run lint:fix

# Type checking
npm run type-check
```

### Pre-commit Hooks

```bash
#!/bin/sh
# .husky/pre-commit
./mvnw spotless:check
cd frontend && npm run lint && npm run test
```

---

## 📚 Additional Resources

### Documentation

- [API Reference](./docs/api.md)
- [Database Schema](./docs/database.md)
- [Deployment Guide](./docs/deployment.md)
- [Contributing Guidelines](./docs/contributing.md)

### Support

- Create issues for bugs
- Use discussions for questions
- Check wiki for detailed guides

---

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for modern fleet management**