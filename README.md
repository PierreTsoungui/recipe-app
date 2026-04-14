# 🍽️ Secure Recipe App

A full-stack web application for creating, managing, and sharing recipes with secure authentication and role-based access control.

The application is built with **Spring Boot** (backend) and **Angular** (frontend), and runs seamlessly using **Docker**.

---

##  Live Features

* 🔐 Secure user registration & login (JWT authentication)
* 🍪 Authentication via HTTP-only cookies (secure against XSS)
* 👤 Role-based access control (USER / WRITER)
* 📝 Create, edit, and delete recipes
* 🌍 Public and private recipe visibility
* 🔍 Search recipes by title
* 🧑‍🍳 User profile with personal recipe overview
* 🔓 Logout functionality (cookie invalidation)

---

## Tech Stack

### Backend

* Java
* Spring Boot
* Spring Security
* JWT Authentication

### Frontend

* Angular
* TypeScript

### Database

* MariaDB

### DevOps

* Docker
* Docker Compose

---

## Run with Docker (Recommended)

The easiest way to start the project is via Docker:

```bash
docker-compose up --build
```

After startup:

* Frontend: http://localhost:4200
* Backend API: http://localhost:8080

---

## ⚙️ Local Development Setup

### Backend

```bash
cd backend
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
ng serve
```

---

## 🔐 Security Features

* Password hashing using **BCrypt**
* JWT authentication stored in **HTTP-only cookies**
* Protection against XSS (no access to token via JavaScript)
* SameSite cookie policy for CSRF mitigation
* Role-based authorization with Spring Security

---
## Screenshots


### 🔐 Authentication
![Register](images/register.png)
![Login](images/login.png)

### Homepage
![Homepage](images/home.png)

### 🍽️ Recipe Detail
![Recipe Detail](images/recipe-detail.png)

---

##  Roadmap

Planned improvements:

* [ ] CI/CD pipeline (GitHub Actions)
* [ ] Recipe comments system
* [ ] Recipe rating system
* [ ] Enhanced security (refresh tokens, token blacklist)
* [ ] Improved UI/UX

---

##  Project Structure

```text
recipe-app/
│
├── backend/        # Spring Boot application
├── frontend/       # Angular application
├── docker-compose.yml
└── README.md
```


---

##  Motivation

This project was developed as part of my learning journey in full-stack development.
The focus was on building a **secure, scalable, and real-world application** using modern technologies.

---

##  Notes

* The application is designed with security best practices in mind
* Authentication is handled statelessly using JWT
* The project is continuously being improved and extended

---
