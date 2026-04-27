<div align="center">

#IN Bharat Nirvachan
### Digital Election Management System

*Empowering the world's largest democracy through technology.*

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

[Overview](#overview) • [Features](#features) • [Tech Stack](#tech-stack) • [Installation](#installation) • [API Reference](#api-reference-overview) 

</div>

---

## Overview

**Bharat Nirvachan** is a comprehensive, full-stack Election Management System that simulates a secure, digital electoral process end-to-end. It provides an intuitive platform for voters to cast their ballots and empowers election administrators to manage the entire electoral lifecycle — from voter registration to live result analytics.

Designed as an **RDBMS & Full-Stack Web Development** project, it demonstrates core database concepts including:
- **Relational schema design** with 13+ normalized tables
- **Cascading foreign key constraints** (`ON DELETE CASCADE`) for referential integrity
- **Multi-table JOINs** for real-time analytics
- **CRUD operations** via a secure RESTful API
- **ORM-based data access** leveraging SQLAlchemy

---

## Features

### Voter Portal
- **EPIC-based Authentication:** Secure login using Voter ID and PIN.
- **Personal Profile:** View verified details including name, DOB, gender, and constituency.
- **Digital Vote Casting:** Seamless, secure ballot submission with double-voting prevention.
- **Constituency Battle:** Live local Top 3 candidate leaderboard.
- **Demographic Pulse:** Interactive age-group participation analytics.
- **National Highlights:** Live tracking of national front runners and overall statistics.

### Admin Portal
- **Full CRUD Management:** Manage Voters, Candidates, Parties, and Constituencies effortlessly.
- **Offline Vote Recording:** Sync physical EVM records into the digital database.
- **Real-Time Dashboard Stats:** Instant recalculations of turnout and vote counts.
- **Secure Deletions:** Custom confirmation modals ensuring safe data removal.

### UI / UX Excellence
- Dual-themed login portals (Saffron for Voters, Navy for Admins) featuring the Tiranga palette.
- Modern aesthetics using **Glassmorphism**, gradients, and animated indicators.
- Fully responsive design for desktop and mobile accessibility.

---

## Tech Stack

### Frontend
- **Framework:** React 19 powered by Vite
- **Styling:** Tailwind CSS + Vanilla CSS
- **Data Visualization:** Recharts
- **Icons & Assets:** Lucide Icons, Custom SVGs

### Backend
- **Framework:** FastAPI (Python)
- **Database ORM:** SQLAlchemy
- **Data Validation:** Pydantic
- **Database Engine:** SQLite (`election_v3.db`)

---

## Installation

### Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/bharat-nirvachan.git
cd bharat-nirvachan
```

### 2. Setup the Backend
Navigate to the `backend` directory, create a virtual environment, and install dependencies.
```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows:
venv\Scripts\activate

# macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install fastapi uvicorn sqlalchemy pydantic

# Initialize the database
python init_db.py

# Start the development server
uvicorn main:app --port 8000 --reload
```
The backend API will be available at: `http://localhost:8000`  
Interactive API Docs (Swagger UI): `http://localhost:8000/docs`

### 3. Setup the Frontend
Open a new terminal window, navigate to the `frontend` directory, and start the Vite dev server.
```bash
cd frontend

# Install dependencies
npm install

# Start the frontend application
npm run dev
```
The frontend will be available at: `http://localhost:5173`

---

## API Reference Overview

The FastAPI backend exposes a robust RESTful API. Below are key endpoints:

- **Authentication:** `POST /api/login`, `POST /api/admin/login`
- **Voter Operations:** `GET /api/voter/{id}`, `POST /api/voter/{id}/vote`
- **Analytics:** `GET /api/stats`, `GET /api/age-participation`
- **Admin Management:** `GET/POST/PUT/DELETE /api/admin/voters`

For full API documentation, run the backend and visit `/docs`.

---

<div align="center">

*Crafted with dedication for the spirit of India’s democracy*  
**Bharat Nirvachan © 2026**

</div>
