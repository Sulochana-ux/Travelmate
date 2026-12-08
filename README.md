# TravelMate AI

Context-Aware AI System for Personalized and Adaptive Travel Planning in India (React + Vite frontend, Spring Boot backend with TiDB Cloud, and optional FastAPI ML service).

## Live Deployment

- **Frontend (Render Static Site):** https://travelmate-frontend-j5ss.onrender.com
- **Backend API (Render Web Service):** https://travelmate-backend-f4yo.onrender.com
- **API Base URL:** `https://travelmate-backend-f4yo.onrender.com/api`

## Repository Structure

- `frontend/` — React + Vite client application (Leaflet maps, i18n, live place discovery, itinerary builder)
- `backend/` — Spring Boot REST API + Dockerfile (TiDB Cloud / MySQL, JWT auth, Open-Meteo, Nominatim, OSRM)
- `ml/` — Python FastAPI recommendation service (optional; backend gracefully falls back when offline)
- `render.yaml` — Render Blueprint configuration for deploying both frontend and backend
