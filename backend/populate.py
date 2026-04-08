import datetime
from database import SessionLocal, engine
import models

def populate():
    db = SessionLocal()
    
    # Check if run before
    if db.query(models.Election).first():
        print("DB already populated")
        return

    # Election
    e1 = models.Election(election_id=1, election_name="General Election 2025", election_type="Lok Sabha", election_date=datetime.date(2025,4,15))
    db.add(e1)

    # Party
    p1 = models.Party(party_id=1, party_name="Bharatiya Janata Party", party_symbol="Lotus")
    p2 = models.Party(party_id=2, party_name="Indian National Congress", party_symbol="Hand")
    db.add_all([p1, p2])

    # Constituency
    c1 = models.Constituency(constituency_id=1, constituency_name="Mumbai South", state_name="Maharashtra", constituency_type="Lok Sabha")
    db.add(c1)

    # Candidate
    cand1 = models.Candidate(candidate_id=1, candidate_name="Arun Mehta", party_id=1, constituency_id=1, election_id=1)
    cand2 = models.Candidate(candidate_id=2, candidate_name="Priya Khanna", party_id=2, constituency_id=1, election_id=1)
    db.add_all([cand1, cand2])

    # Voter
    v1 = models.Voter(voter_id=101, voter_name="Amit Sharma", dob=datetime.date(1995,3,12), gender="Male", address="Flat 12, Laxmi Nagar", constituency_id=1, auth_pin="1234")
    db.add(v1)

    db.commit()
    print("Database populated successfully.")

if __name__ == "__main__":
    populate()
