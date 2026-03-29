# 🍎 Fruit Web

A premium, modern web application for managing your favorite fruits. Built with Node.js, Express, PostgreSQL, and a stunning Glassmorphism UI.

## ✨ Features

*   **User Authentication**: Secure Registration & Login system using JSON Web Tokens (JWT).
*   **Fruit Management**: Full CRUD operations to add, view, and delete your customized fruits.
*   **Premium UI**: A sleek, translucent glassmorphism design with floating background animations and vibrant colors.
*   **Responsive**: Adapts gracefully to all screen sizes.
*   **Dockerized**: Seamless setup and deployment using Docker Compose.

## 🛠️ Technology Stack

*   **Backend**: Node.js, Express.js
*   **Database**: PostgreSQL
*   **ORM**: Sequelize
*   **Frontend**: Vanilla HTML5, CSS3, JavaScript
*   **Infrastructure**: Docker, Docker Compose

## 🚀 Getting Started

### Prerequisites

*   [Docker](https://www.docker.com/) and Docker Compose installed on your local machine.

### Installation & Running

1.  Clone this repository:
    ```bash
    git clone https://github.com/YOUR_USERNAME/fruit-web.git
    cd fruit-web
    ```

2.  Start the application and database containers:
    ```bash
    docker-compose up -d --build
    ```

3.  Open your web browser and navigate to:
    ```
    http://localhost:3000
    ```

*(Note: On the first run, the Node.js server has built-in retry logic to wait for the PostgreSQL database cluster to initialize completely).*

## 📂 Project Structure

```
fruit-web/
├── public/              # Frontend static files (HTML, CSS, JS)
│   ├── index.html       # Main application interface
│   ├── style.css        # Premium UI styles & animations
│   └── app.js           # Frontend logic & API calls
├── Dockerfile           # Docker configuration for the Node.js image
├── docker-compose.yml   # Multi-container orchestration (App + Database)
├── package.json         # Node.js dependencies and scripts
└── server.js            # Node.js Express server, API routes, and Sequelize Models
```

## 🔒 Security

*   Passwords are cryptographically hashed using `bcryptjs` before being stored in the database.
*   Session management is handled via secure `jsonwebtoken` (JWT), protected against direct manipulation.
