
# AidSync Web Application

Disaster relief and volunteer coordination platform.

## Quick Setup

```bash
npm install
npm run db:setup
```

## Run Commands

### 1. Development Mode (Two Terminals)
- **Backend API**: `npm run dev:server` → `http://localhost:8787`
- **Frontend App**: `npm run dev` → `http://localhost:5173`

### 2. Demo Mode (Single Terminal)
```bash
npm run build && npm run start
```
*Serves full application on `http://localhost:8787`*

## Script Reference

- `npm install` — Install dependencies
- `npm run db:setup` — Reset and seed SQLite database
- `npm run dev:server` — Start backend server (Node `--watch`)
- `npm run dev` — Start Vite frontend dev server
- `npm run build` — Build production frontend
- `npm run start` — Serve production build + API routes

## Demo Credentials

All seed demo accounts use the default password: **`AidSync@2026`**

| Role | Name | Email | Password | Description / Status |
| :--- | :--- | :--- | :--- | :--- |
| **Emergency Manager (Admin)** | Emergency Ops Admin | `admin@aidsync.local` | `AidSync@2026` | Verifies requests & manages resource allocations |
| **Field Volunteer** | Tanvir Ahmed | `volunteer@aidsync.local` | `AidSync@2026` | Available for accepting & fulfilling relief tasks |
| **Field Volunteer** | Nusrat Jahan | `volunteer2@aidsync.local` | `AidSync@2026` | Available volunteer for task assignment |
| **Field Volunteer** | Rahat Hossain | `volunteer3@aidsync.local` | `AidSync@2026` | Busy status volunteer |
| **Affected Individual (Requester)** | Anisur Rahman | `requester@aidsync.local` | `AidSync@2026` | Submits emergency relief requests & tracks status |
| **Affected Individual (Requester)** | Farhana Yasmin | `requester2@aidsync.local` | `AidSync@2026` | Submits emergency relief requests & tracks status |



  