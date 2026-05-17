# upTask Productivity Suite

A full-stack, cross-platform task management SaaS application featuring a "Redis Dark" theme, zero-knowledge encryption, natural language processing for task input, and local authentication.

## Prerequisites

- **Node.js**: v18+
- **MongoDB**: Running locally or via Docker
- **Redis**: Running locally or via Docker
- **Docker/Docker Compose** (Optional, for containerized run)

## Quick Start (Local Development)

### 1. Database Setup

Ensure you have MongoDB running on `mongodb://localhost:27017` and Redis running on `redis://localhost:6379`.

*Alternatively, run them using Docker:*

```bash
cd infra
docker-compose up -d mongo redis
```

### 2. Backend Setup

1. Open a terminal and navigate to the backend directory:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Setup environment variables:
   Copy `.env.example` to `.env`. Update the `JWT_SECRET`, `ENCRYPTION_KEY`, and `ENCRYPTION_IV` values as instructed inside `.env.example`.

4. Start the backend development server:

   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:5000`.

*Note: Google OAuth, Firebase Admin (for push notifications), and Razorpay configurations in the `.env` are completely optional. The app gracefully falls back to local email/password auth and disables premium scraping and notifications if they are absent.*

### 3. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Set environment variables:
   Create a `.env` file in the frontend directory with the following content:

   ```bash
   VITE_API_URL=http://localhost:5000/api
   ```

4. Start the frontend development server:

   ```bash
   npm run dev
   ```

   The web application will be available at `http://localhost:3000`.

## Docker Compose (Production Build)

If you have Docker installed, you can skip local node installations and use `docker-compose`.

```bash
cd infra
docker-compose up --build -d
```

- Frontend will be available at `http://localhost:3000`
- Backend will be available at `http://localhost:5000`

## Features Working Out of the Box

- **Local Authentication**: Register and Login using an Email & Password.
- **Task Management**: CRUD operations on tasks.
- **Zero-Knowledge Encryption**: Tasks are AES-encrypted in the database.
- **NLP Task Parsing**: Input natural language (e.g., "Review document tomorrow at 5pm") and the server parses the dates correctly.
- **Dashboard & Productivity Tracking**: Pomodoro Timer, Calendar View, Milestones & Tags tracking.
- **Premium Upgrades**: Razorpay API structure is setup for subscriptions.
