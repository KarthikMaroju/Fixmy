# Fixmy — Home Services Marketplace

Fixmy connects customers with home-service professionals for electrical, plumbing, appliance repair, cleaning and carpentry work.

## Stack
- Frontend: React 18, Vite and plain CSS
- API: Python 3.12, FastAPI, SQLAlchemy and JWT
- Database: MySQL 8
- Local orchestration: Docker Compose

## Run locally
1. Copy .env.example to .env and change the secrets.
2. Start MySQL and the API: docker compose up --build
3. Open http://localhost:5173

The API runs on http://localhost:8000 and Swagger docs are at /docs.

## Project structure
- frontend/ — responsive customer-facing React application
- backend/app/ — API, models, schemas, authentication and database setup
- backend/tests/ — API smoke tests
- database/ — MySQL schema and indexes
- docker-compose.yml — local development services

## MVP functionality
- Browse and filter service categories
- Submit a service booking request
- Register and sign in using hashed passwords
- View bookings belonging to the signed-in customer
- API health endpoint and interactive OpenAPI documentation

## Production checklist
Set strong unique SECRET_KEY and MYSQL_PASSWORD values, use managed MySQL, configure HTTPS and CORS for your deployed frontend origin, add email/SMS notifications and payment provider credentials, then deploy the frontend and API to your chosen hosting providers. Never commit .env or production secrets.

## API routes
- GET /api/health
- GET /api/services
- POST /api/auth/register
- POST /api/auth/login
- GET /api/bookings/me
- POST /api/bookings

This is an MVP starter. Provider onboarding, admin moderation, live availability, payments, reviews and notification workflows are planned next steps.
