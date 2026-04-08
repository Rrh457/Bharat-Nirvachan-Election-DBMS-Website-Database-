from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
import uvicorn
from typing import List, Optional
from datetime import date, datetime

import models
from database import engine, get_db

app = FastAPI(title="Election Management System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LoginRequest(BaseModel):
    voter_id: str
    auth_pin: str

class AdminLoginRequest(BaseModel):
    username: str
    password: str

# Pydantic Schemas
class VoterBase(BaseModel):
    voter_name: str
    dob: date
    gender: str
    address: str
    constituency_id: int
    auth_pin: Optional[str] = "123456"

class VoterCreate(VoterBase):
    pass

class PartyCreate(BaseModel):
    party_name: str
    party_symbol: str

class ConstituencyCreate(BaseModel):
    constituency_name: str
    state_name: str
    constituency_type: str

class CandidateCreate(BaseModel):
    candidate_name: str
    party_id: int
    constituency_id: int
    election_id: int

class BulkUploadRequest(BaseModel):
    voters: List[VoterCreate]

@app.post("/api/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    if req.voter_id.startswith("EPIC"):
        v_id = int(req.voter_id.replace("EPIC", ""))
    else:
        v_id = int(req.voter_id)

    voter = db.query(models.Voter).filter(models.Voter.voter_id == v_id).first()
    if not voter or voter.auth_pin != req.auth_pin:
        raise HTTPException(status_code=401, detail="Invalid Voter ID or PIN")
    return {"message": "Login successful", "voter_id": voter.voter_id, "name": voter.voter_name}

@app.post("/api/admin/login")
def admin_login(req: AdminLoginRequest, db: Session = Depends(get_db)):
    admin = db.query(models.AdminUser).filter(func.lower(models.AdminUser.username) == req.username.lower()).first()
    if not admin or admin.password_hash != req.password:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    return {"message": "Admin login successful", "username": admin.username}

@app.get("/api/voter/{voter_id}")
def get_voter(voter_id: int, db: Session = Depends(get_db)):
    voter = db.query(models.Voter).filter(models.Voter.voter_id == voter_id).first()
    if not voter:
        raise HTTPException(status_code=404, detail="Voter not found")
    constituency = db.query(models.Constituency).filter(models.Constituency.constituency_id == voter.constituency_id).first()
    return {
        "voter_id": voter.voter_id,
        "name": voter.voter_name,
        "dob": voter.dob,
        "gender": voter.gender,
        "constituency_name": constituency.constituency_name if constituency else "Unknown",
        "has_voted": bool(db.query(models.Vote).filter(models.Vote.voter_id == voter_id).first())
    }

@app.get("/api/voter/{voter_id}/candidates")
def get_candidates(voter_id: int, db: Session = Depends(get_db)):
    voter = db.query(models.Voter).filter(models.Voter.voter_id == voter_id).first()
    if not voter:
        raise HTTPException(status_code=404, detail="Voter not found")
    
    candidates = db.query(models.Candidate, models.Party).join(models.Party).filter(models.Candidate.constituency_id == voter.constituency_id).all()
    return [{"candidate_id": c.candidate_id, "name": c.candidate_name, "party": p.party_name, "symbol": p.party_symbol} for c, p in candidates]

class VoteRequest(BaseModel):
    candidate_id: int
    election_id: int

@app.post("/api/voter/{voter_id}/vote")
def cast_vote(voter_id: int, req: VoteRequest, db: Session = Depends(get_db)):
    existing = db.query(models.Vote).filter(models.Vote.voter_id == voter_id, models.Vote.election_id == req.election_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Vote already cast in this election")
        
    vote = models.Vote(voter_id=voter_id, candidate_id=req.candidate_id, election_id=req.election_id, vote_time=datetime.now())
    db.add(vote)
    db.commit()
    return {"message": "Vote cast successfully"}

@app.get("/api/stats")
def get_stats(db: Session = Depends(get_db)):
    total_voters = db.query(models.Voter).count()
    total_votes = db.query(models.Vote).count()
    
    party_votes = db.query(
        models.Party.party_name,
        func.count(models.Vote.vote_id).label("total")
    ).join(models.Candidate, models.Candidate.candidate_id == models.Vote.candidate_id)\
     .join(models.Party, models.Party.party_id == models.Candidate.party_id)\
     .group_by(models.Party.party_name).all()
     
    party_trends = [{"party": p[0], "votes": p[1]} for p in party_votes]
    leading_party = max(party_trends, key=lambda x: x['votes']) if party_trends else None
    
    candidate_stats = db.query(
        models.Candidate.candidate_name,
        models.Party.party_name,
        func.count(models.Vote.vote_id).label("total")
    ).join(models.Vote, models.Vote.candidate_id == models.Candidate.candidate_id)\
     .join(models.Party, models.Party.party_id == models.Candidate.party_id)\
     .group_by(models.Candidate.candidate_name, models.Party.party_name)\
     .order_by(func.count(models.Vote.vote_id).desc())\
     .limit(3).all()

    return {
        "total_eligible": total_voters,
        "total_votes_recorded": total_votes,
        "turnout_percentage": round((total_votes / total_voters * 100), 1) if total_voters > 0 else 0,
        "party_trends": party_trends,
        "leading_party": leading_party,
        "top_candidates": [{"name": c[0], "party": c[1], "votes": c[2]} for c in candidate_stats]
    }

@app.get("/api/age-participation")
def get_age_participation(db: Session = Depends(get_db)):
    voters = db.query(models.Voter).all()
    today = date.today()
    
    counts = {
        "18-25": 0,
        "26-40": 0,
        "41-60": 0,
        "60+": 0
    }
    
    for v in voters:
        age = today.year - v.dob.year - ((today.month, today.day) < (v.dob.month, v.dob.day))
        if 18 <= age <= 25: counts["18-25"] += 1
        elif 26 <= age <= 40: counts["26-40"] += 1
        elif 41 <= age <= 60: counts["41-60"] += 1
        elif age > 60: counts["60+"] += 1
        
    return [{"age_group": k, "voters": v} for k, v in counts.items()]

@app.get("/api/voter/{voter_id}/constituency-leaderboard")
def get_constituency_leaderboard(voter_id: int, db: Session = Depends(get_db)):
    voter = db.query(models.Voter).filter(models.Voter.voter_id == voter_id).first()
    if not voter:
        raise HTTPException(status_code=404, detail="Voter not found")
        
    candidate_stats = db.query(
        models.Candidate.candidate_name,
        models.Party.party_name,
        models.Party.party_symbol,
        func.count(models.Vote.vote_id).label("total")
    ).join(models.Vote, models.Vote.candidate_id == models.Candidate.candidate_id)\
     .join(models.Party, models.Party.party_id == models.Candidate.party_id)\
     .filter(models.Candidate.constituency_id == voter.constituency_id)\
     .group_by(models.Candidate.candidate_name, models.Party.party_name, models.Party.party_symbol)\
     .order_by(func.count(models.Vote.vote_id).desc())\
     .limit(3).all()
     
    return [{"name": c[0], "party": c[1], "symbol": c[2], "votes": c[3]} for c in candidate_stats]

@app.get("/api/admin/voters")
def get_admin_voters(db: Session = Depends(get_db)):
    voters = db.query(models.Voter, models.Constituency).join(models.Constituency).all()
    votes = db.query(models.Vote.voter_id).all()
    voted_set = {v[0] for v in votes}
    
    result = []
    for v, c in voters:
        result.append({
            "id": v.voter_id,
            "voter_id_display": f"IN-{v.voter_id}-{c.constituency_name[:3].upper()}",
            "name": v.voter_name,
            "gender": v.gender,
            "constituency": c.constituency_name,
            "constituency_id": v.constituency_id,
            "dob": v.dob,
            "address": v.address,
            "status": "VERIFIED" if v.voter_id in voted_set else "PENDING"
        })
    return result

@app.post("/api/admin/voters")
def create_voter(voter: VoterCreate, db: Session = Depends(get_db)):
    db_voter = models.Voter(**voter.dict())
    db.add(db_voter)
    db.commit()
    db.refresh(db_voter)
    return db_voter

@app.put("/api/admin/voters/{voter_id}")
def update_voter(voter_id: int, voter: VoterCreate, db: Session = Depends(get_db)):
    db_voter = db.query(models.Voter).filter(models.Voter.voter_id == voter_id).first()
    if not db_voter:
        raise HTTPException(status_code=404, detail="Voter not found")
    for key, value in voter.dict().items():
        setattr(db_voter, key, value)
    db.commit()
    return db_voter

@app.delete("/api/admin/voters/{voter_id}")
def delete_voter(voter_id: int, db: Session = Depends(get_db)):
    db_voter = db.query(models.Voter).filter(models.Voter.voter_id == voter_id).first()
    if not db_voter:
        raise HTTPException(status_code=404, detail="Voter not found")
    db.delete(db_voter)
    db.commit()
    return {"message": "Voter deleted"}

@app.post("/api/admin/voters/{voter_id}/record-vote")
def admin_record_vote(voter_id: int, req: VoteRequest, db: Session = Depends(get_db)):
    voter = db.query(models.Voter).filter(models.Voter.voter_id == voter_id).first()
    if not voter:
        raise HTTPException(status_code=404, detail="Voter not found")
        
    existing = db.query(models.Vote).filter(models.Vote.voter_id == voter_id, models.Vote.election_id == req.election_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Voter has already cast a vote")
        
    vote = models.Vote(voter_id=voter_id, candidate_id=req.candidate_id, election_id=req.election_id, vote_time=datetime.now())
    db.add(vote)
    db.commit()
    return {"message": "Offline vote recorded successfully"}

@app.post("/api/admin/voters/bulk")
def bulk_upload_voters(req: BulkUploadRequest, db: Session = Depends(get_db)):
    for v in req.voters:
        db_voter = models.Voter(**v.dict())
        db.add(db_voter)
    db.commit()
    return {"message": f"Successfully uploaded {len(req.voters)} voters"}

# Party CRUD
@app.get("/api/admin/parties")
def get_parties(db: Session = Depends(get_db)):
    return db.query(models.Party).all()

@app.post("/api/admin/parties")
def create_party(party: PartyCreate, db: Session = Depends(get_db)):
    db_party = models.Party(**party.dict())
    db.add(db_party)
    db.commit()
    db.refresh(db_party)
    return db_party

@app.delete("/api/admin/parties/{party_id}")
def delete_party(party_id: int, db: Session = Depends(get_db)):
    db_party = db.query(models.Party).filter(models.Party.party_id == party_id).first()
    if not db_party:
        raise HTTPException(status_code=404, detail="Party not found")
    db.delete(db_party)
    db.commit()
    return {"message": "Party deleted"}

# Constituency CRUD
@app.get("/api/admin/constituencies")
def get_constituencies(db: Session = Depends(get_db)):
    return db.query(models.Constituency).all()

@app.post("/api/admin/constituencies")
def create_constituency(constituency: ConstituencyCreate, db: Session = Depends(get_db)):
    db_const = models.Constituency(**constituency.dict())
    db.add(db_const)
    db.commit()
    db.refresh(db_const)
    return db_const

@app.delete("/api/admin/constituencies/{constituency_id}")
def delete_constituency(constituency_id: int, db: Session = Depends(get_db)):
    db_const = db.query(models.Constituency).filter(models.Constituency.constituency_id == constituency_id).first()
    if not db_const:
        raise HTTPException(status_code=404, detail="Constituency not found")
    db.delete(db_const)
    db.commit()
    return {"message": "Constituency deleted"}

# Candidate CRUD
@app.get("/api/admin/candidates")
def get_admin_candidates(db: Session = Depends(get_db)):
    candidates = db.query(models.Candidate, models.Party, models.Constituency)\
        .join(models.Party)\
        .join(models.Constituency).all()
    return [{
        "candidate_id": c.candidate_id,
        "name": c.candidate_name,
        "party": p.party_name,
        "constituency": cons.constituency_name
    } for c, p, cons in candidates]

@app.post("/api/admin/candidates")
def create_candidate(candidate: CandidateCreate, db: Session = Depends(get_db)):
    db_cand = models.Candidate(**candidate.dict())
    db.add(db_cand)
    db.commit()
    db.refresh(db_cand)
    return db_cand

@app.delete("/api/admin/candidates/{candidate_id}")
def delete_candidate(candidate_id: int, db: Session = Depends(get_db)):
    db_cand = db.query(models.Candidate).filter(models.Candidate.candidate_id == candidate_id).first()
    if not db_cand:
        raise HTTPException(status_code=404, detail="Candidate not found")
    db.delete(db_cand)
    db.commit()
    return {"message": "Candidate deleted"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
