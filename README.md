# Login Form Backend

A Node.js/Express backend server for user authentication with PostgreSQL database integration.

## Features

- User registration with password hashing
- User login with JWT authentication
- PostgreSQL database integration
- CORS enabled for frontend communication
- Health check endpoint
- Student data management

## Tech Stack

- Node.js
- Express.js
- PostgreSQL
- bcrypt for password hashing
- jsonwebtoken for JWT tokens
- CORS middleware

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
# Copy the example file
cp env.example .env

# Edit .env with your database credentials
POSTGRES_USER=your_username
POSTGRES_HOST=localhost
POSTGRES_DB=your_database
POSTGRES_PASSWORD=your_password
POSTGRES_PORT=5432
JWT_SECRET=your_jwt_secret
PORT=5000
NODE_ENV=development
```

3. Set up database tables (see DEPLOYMENT.md)

4. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run build` - Build script (no-op for Node.js)

## API Endpoints

- `POST /signup` - User registration
- `POST /login` - User login
- `POST /` - Add student data
- `GET /health` - Health check

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    age INTEGER,
    gender VARCHAR(10),
    no VARCHAR(20),
    jwt TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Students Table
```sql
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    age INTEGER,
    stclass VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Deployment

See the main DEPLOYMENT.md file for deployment instructions. 
