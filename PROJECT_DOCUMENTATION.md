# 🇮🇳 Bharat Nirvachan — Election Management System
### Project Presentation Document

---

## 📌 Table of Contents
1. [Project Overview](#1-project-overview)
2. [Frontend — User Interfaces](#2-frontend--user-interfaces)
3. [Database Design (RDBMS)](#3-database-design-rdbms)
4. [Backend SQL Queries & Logic](#4-backend-sql-queries--logic)
5. [Backend Architecture](#5-backend-architecture)
6. [CRUD Operations Summary](#6-crud-operations-summary)

---

## 1. Project Overview

**Bharat Nirvachan** is a full-stack, web-based Election Management System built to simulate India's digital electoral process.

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Axios, Recharts, Lucide Icons |
| Backend | FastAPI (Python), SQLAlchemy ORM |
| Database | SQLite (`election_v3.db`) |
| Styling | Vanilla CSS + Tailwind CSS |

---

## 2. Frontend — User Interfaces

### 2.1 Login Page (`/login`)
Dual-themed login portal using the Indian flag palette.

| Mode | Theme | Fields |
|---|---|---|
| **Voter Login** | Navy Blue + Green | EPIC Number (Voter ID), Security PIN |
| **Admin Login** | Saffron + Orange | Username, Password |

---

### 2.2 Voter Dashboard (`/dashboard`)

#### a) Voter Profile Card
Displays voter's personal data from the `VOTER` and `CONSTITUENCY` tables:
- Full Name, EPIC Number (Voter ID), Date of Birth, Gender, Assembly Constituency

#### b) Vote Status Card
- If **not voted** — "Cast Vote Now" → fetches candidates for voter's constituency
- If **voted** — "Vote Recorded / Authenticated" badge

#### c) Constituency Battle (Local Leaderboard)
Top 3 candidates in the voter's specific constituency with medal emojis (Gold, Silver, Bronze).

#### d) Demographic Pulse
Animated bar chart showing age-group distribution of registered voters (18-25, 26-40, 41-60, 60+) with the leading group highlighted with a dynamic insight.

#### e) National Stats
Total Votes Cast (LIVE), Turnout Percentage, Eligible Electors

#### f) National Highlights
- NATIONAL FRONT RUNNER — party with highest national vote count
- Top Nominees (National) — Top 3 candidates nationally

---

### 2.3 Admin Dashboard (`/admin`)

#### Tabs and Functionality:

| Tab | Shows | CRUD Actions |
|---|---|---|
| **Voters** | All registered voters, Voted/Pending status | Add, Edit, Delete, Record Offline Vote |
| **Candidates** | All candidates, party, constituency | Add, Delete |
| **Parties** | All political parties with symbols | Add, Delete |
| **Constituencies** | All constituencies with state and type | Add, Delete |

#### Key Admin Features
- **Real-Time Stats Bar**: Total Voters, Total Votes, Turnout % — recalculates live on every operation
- **Custom Delete Modal**: Premium React modal for delete confirmation
- **Offline Vote Recording**: Admin can record a physical EVM vote; duplicates blocked by DB constraint

---

## 3. Database Design (RDBMS)

### 3.1 Entity-Relationship Overview

```
CONSTITUENCY ──────── VOTER ──────── VOTER_PHONE  (multi-valued)
                        |
                        +─── VOTE ─────── CANDIDATE ─── PARTY
                        |       |              |
                        |       +── ELECTION   +── CONSTITUENCY
                        |
                        +─── VERIFICATION

CONSTITUENCY ──────── VOTING_BOOTH
CONSTITUENCY ──────── CANDIDATE

CANDIDATE ─── CAMPAIGN_EVENT ─── EVENT_FUND
                               ─── EVENT_DATE      (multi-valued)
                               ─── EVENT_LOCATION  (multi-valued)

CANDIDATES ─── CONTESTS_IN  ─── CONSTITUENCY
CANDIDATE  ─── PARTICIPATES ─── ELECTION

RESULTS ─── ELECTION + CONSTITUENCY
```

### 3.2 Table Schemas

#### `CONSTITUENCY`
```sql
CREATE TABLE CONSTITUENCY (
    constituency_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    constituency_name TEXT NOT NULL,
    state_name        TEXT NOT NULL,
    constituency_type TEXT NOT NULL,
    UNIQUE(constituency_name, state_name)
);
```

#### `VOTER` — Central entity
```sql
CREATE TABLE VOTER (
    voter_id        INTEGER PRIMARY KEY AUTOINCREMENT,
    voter_name      TEXT    NOT NULL,
    dob             DATE    NOT NULL,
    gender          TEXT    NOT NULL,
    address         TEXT    NOT NULL,
    constituency_id INTEGER NOT NULL,
    auth_pin        TEXT    NOT NULL DEFAULT '123456',
    FOREIGN KEY(constituency_id) REFERENCES CONSTITUENCY(constituency_id) ON DELETE CASCADE
);
```

#### `VOTER_PHONE` — Multi-valued attribute
```sql
CREATE TABLE VOTER_PHONE (
    voter_id INTEGER REFERENCES VOTER(voter_id) ON DELETE CASCADE,
    phone_no TEXT,
    PRIMARY KEY(voter_id, phone_no)
);
```

#### `ELECTION`
```sql
CREATE TABLE ELECTION (
    election_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    election_name TEXT NOT NULL,
    election_type TEXT NOT NULL,
    election_date DATE NOT NULL
);
```

#### `PARTY`
```sql
CREATE TABLE PARTY (
    party_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    party_name   TEXT NOT NULL UNIQUE,
    party_symbol TEXT NOT NULL
);
```

#### `CANDIDATE`
```sql
CREATE TABLE CANDIDATE (
    candidate_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    candidate_name  TEXT    NOT NULL,
    party_id        INTEGER REFERENCES PARTY(party_id)               ON DELETE CASCADE,
    constituency_id INTEGER REFERENCES CONSTITUENCY(constituency_id) ON DELETE CASCADE,
    election_id     INTEGER REFERENCES ELECTION(election_id)         ON DELETE CASCADE
);
```

#### `VOTE` — Core transaction table
```sql
CREATE TABLE VOTE (
    vote_id      INTEGER  PRIMARY KEY AUTOINCREMENT,
    voter_id     INTEGER  NOT NULL,
    candidate_id INTEGER  REFERENCES CANDIDATE(candidate_id) ON DELETE CASCADE,
    election_id  INTEGER  REFERENCES ELECTION(election_id)  ON DELETE CASCADE,
    vote_time    DATETIME NOT NULL,
    UNIQUE (voter_id, election_id),   -- Prevents double voting
    FOREIGN KEY(voter_id) REFERENCES VOTER(voter_id) ON DELETE CASCADE
);
```
> **Key Constraint**: `UNIQUE(voter_id, election_id)` ensures no voter can vote twice in the same election.

#### `VERIFICATION`
```sql
CREATE TABLE VERIFICATION (
    verification_id     INTEGER  PRIMARY KEY AUTOINCREMENT,
    voter_id            INTEGER  NOT NULL UNIQUE,
    verification_status TEXT     NOT NULL,
    verification_time   DATETIME NOT NULL,
    FOREIGN KEY(voter_id) REFERENCES VOTER(voter_id) ON DELETE CASCADE
);
```

#### `RESULTS`
```sql
CREATE TABLE RESULTS (
    result_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    election_id     INTEGER REFERENCES ELECTION(election_id)         ON DELETE CASCADE,
    constituency_id INTEGER REFERENCES CONSTITUENCY(constituency_id) ON DELETE CASCADE,
    total_votes     INTEGER NOT NULL DEFAULT 0,
    UNIQUE (election_id, constituency_id)
);
```

### 3.3 Cascading Deletes

| Delete | Cascades To |
|---|---|
| Constituency | All linked Voters, Candidates, Voting Booths |
| Voter | Their Votes, Phone numbers, Verification record |
| Candidate | All Votes cast for them |
| Party | All Candidates of that party |
| Election | All Votes, Results, Candidates linked |

Enforced at both **SQL schema level** (`ON DELETE CASCADE`) and **SQLAlchemy ORM level** (`cascade="all, delete-orphan"`).

---

## 4. Backend SQL Queries & Logic

### 4.1 Voter Authentication
```sql
SELECT * FROM VOTER
WHERE voter_id = :voter_id AND auth_pin = :auth_pin;
```

### 4.2 Get Voter Profile + Constituency
```sql
SELECT V.voter_id, V.voter_name, V.dob, V.gender, C.constituency_name
FROM   VOTER V
JOIN   CONSTITUENCY C ON V.constituency_id = C.constituency_id
WHERE  V.voter_id = :voter_id;

-- Check vote status
SELECT vote_id FROM VOTE WHERE voter_id = :voter_id LIMIT 1;
```

### 4.3 Candidates for Voter's Constituency
```sql
SELECT CA.candidate_id, CA.candidate_name, P.party_name, P.party_symbol
FROM   CANDIDATE CA
JOIN   PARTY P ON P.party_id = CA.party_id
WHERE  CA.constituency_id = :voter_constituency_id;
```

### 4.4 Cast Vote (with Duplicate Check)
```sql
-- Check for existing vote
SELECT * FROM VOTE
WHERE voter_id = :voter_id AND election_id = :election_id;

-- Insert if not exists
INSERT INTO VOTE (voter_id, candidate_id, election_id, vote_time)
VALUES (:voter_id, :candidate_id, :election_id, CURRENT_TIMESTAMP);
```

### 4.5 National Statistics API
```sql
-- Total voters
SELECT COUNT(*) FROM VOTER;

-- Total votes
SELECT COUNT(*) FROM VOTE;

-- Party-wise vote totals (National Front Runner)
SELECT   P.party_name, COUNT(V.vote_id) AS total_votes
FROM     VOTE V
JOIN     CANDIDATE C ON C.candidate_id = V.candidate_id
JOIN     PARTY P     ON P.party_id     = C.party_id
GROUP BY P.party_name
ORDER BY total_votes DESC;

-- Top 3 candidates nationally
SELECT   CA.candidate_name, P.party_name, COUNT(V.vote_id) AS total
FROM     VOTE V
JOIN     CANDIDATE CA ON CA.candidate_id = V.candidate_id
JOIN     PARTY P      ON P.party_id      = CA.party_id
GROUP BY CA.candidate_name, P.party_name
ORDER BY total DESC
LIMIT 3;
```

### 4.6 Constituency-Level Leaderboard
```sql
SELECT   CA.candidate_name, P.party_name, P.party_symbol, COUNT(V.vote_id) AS total
FROM     VOTE V
JOIN     CANDIDATE CA ON CA.candidate_id = V.candidate_id
JOIN     PARTY P      ON P.party_id = CA.party_id
WHERE    CA.constituency_id = :voter_constituency_id
GROUP BY CA.candidate_name, P.party_name, P.party_symbol
ORDER BY total DESC
LIMIT 3;
```

### 4.7 Demographic Age Participation
```sql
-- Fetch all voter DOBs
SELECT dob FROM VOTER;
```
```python
# Python groups by age band server-side:
age = today.year - dob.year - correction
# Groups: 18-25 | 26-40 | 41-60 | 60+
```

### 4.8 Admin — All Voters with Vote Status
```sql
SELECT V.voter_id, V.voter_name, V.gender, V.dob, V.address,
       C.constituency_name,
       CASE WHEN VO.voter_id IS NOT NULL THEN 'VERIFIED' ELSE 'PENDING' END AS status
FROM   VOTER V
JOIN   CONSTITUENCY C ON C.constituency_id = V.constituency_id
LEFT JOIN VOTE VO     ON VO.voter_id = V.voter_id;
```

---

## 5. Backend Architecture

### 5.1 Architecture Diagram
```
React Frontend (Vite)
        |
        |  HTTP / REST API (Axios)
        v
FastAPI Application (Python)
        |
        +-- Pydantic  --> Request/Response Validation
        +-- SQLAlchemy ORM --> DB Abstraction Layer
        |
        v
SQLite Database (election_v3.db)
```

### 5.2 File Structure
```
backend/
+-- main.py         <- All API route handlers (FastAPI decorators)
+-- models.py       <- SQLAlchemy ORM class definitions
+-- database.py     <- Engine + Session + Declarative Base setup
+-- schema.sql      <- Raw SQL schema (source of truth)
+-- init_db.py      <- DB initialisation script
+-- election_v3.db  <- SQLite database file
```

### 5.3 Database Session (Dependency Injection)
```python
def get_db():
    db = SessionLocal()
    try:
        yield db       # Provides fresh session per request
    finally:
        db.close()     # Always closes after response
```

### 5.4 ORM Model Example
```python
class Voter(Base):
    __tablename__ = "VOTER"
    voter_id        = Column(Integer, primary_key=True, autoincrement=True)
    voter_name      = Column(String(100), nullable=False)
    dob             = Column(Date, nullable=False)
    constituency_id = Column(Integer, ForeignKey("CONSTITUENCY.constituency_id"))
    auth_pin        = Column(String(255), default='123456')

    # Cascading delete relationships (ORM level)
    votes        = relationship("Vote",         cascade="all, delete-orphan")
    phones       = relationship("VoterPhone",   cascade="all, delete-orphan")
    verification = relationship("Verification", cascade="all, delete-orphan")
```

### 5.5 Key API Endpoint Examples
```python
# READ - Get voter profile
@app.get("/api/voter/{voter_id}")
def get_voter(voter_id: int, db: Session = Depends(get_db)):
    voter = db.query(models.Voter)\
              .filter(models.Voter.voter_id == voter_id).first()
    ...

# CREATE - Cast vote with duplicate protection
@app.post("/api/voter/{voter_id}/vote")
def cast_vote(voter_id: int, req: VoteRequest, db: Session = Depends(get_db)):
    existing = db.query(models.Vote)\
                 .filter(models.Vote.voter_id == voter_id,
                         models.Vote.election_id == req.election_id).first()
    if existing:
        raise HTTPException(400, "Vote already cast")
    vote = models.Vote(voter_id=voter_id, ...)
    db.add(vote)
    db.commit()

# DELETE - With cascade
@app.delete("/api/admin/voters/{voter_id}")
def delete_voter(voter_id: int, db: Session = Depends(get_db)):
    db_voter = db.query(models.Voter).filter(...).first()
    db.delete(db_voter)   # Cascades to VOTE, PHONE, VERIFICATION
    db.commit()
```

---

## 6. CRUD Operations Summary

| Entity | Create | Read | Update | Delete |
|---|---|---|---|---|
| **Voter** | `POST /api/admin/voters` | `GET /api/admin/voters` | `PUT /api/admin/voters/{id}` | `DELETE /api/admin/voters/{id}` |
| **Party** | `POST /api/admin/parties` | `GET /api/admin/parties` | — | `DELETE /api/admin/parties/{id}` |
| **Constituency** | `POST /api/admin/constituencies` | `GET /api/admin/constituencies` | — | `DELETE /api/admin/constituencies/{id}` |
| **Candidate** | `POST /api/admin/candidates` | `GET /api/admin/candidates` | — | `DELETE /api/admin/candidates/{id}` |
| **Vote (Voter)** | `POST /api/voter/{id}/vote` | — | — | — |
| **Vote (Admin)** | `POST /api/admin/voters/{id}/record-vote` | — | — | — |
| **Stats** | — | `GET /api/stats` | — | — |
| **Age Analytics** | — | `GET /api/age-participation` | — | — |
| **Local Leaderboard** | — | `GET /api/voter/{id}/constituency-leaderboard` | — | — |

> All delete operations cascade through the database via `ON DELETE CASCADE` constraints, ensuring complete referential integrity with zero orphaned records.

---

*Bharat Nirvachan Election Management System | RDBMS and Full-Stack Web Development*
