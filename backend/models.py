from sqlalchemy import Column, Integer, String, Date, ForeignKey, DateTime, DECIMAL, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base

class AdminUser(Base):
    __tablename__ = "ADMIN_USER"
    username = Column(String(100), primary_key=True)
    password_hash = Column(String(255), nullable=False)

class Constituency(Base):
    __tablename__ = "CONSTITUENCY"
    constituency_id = Column(Integer, primary_key=True, autoincrement=True)
    constituency_name = Column(String(100), nullable=False)
    state_name = Column(String(100), nullable=False)
    constituency_type = Column(String(50), nullable=False)
    
    __table_args__ = (UniqueConstraint('constituency_name', 'state_name', name='_constituency_state_uc'),)

    voters = relationship("Voter", back_populates="constituency")
    candidates = relationship("Candidate", back_populates="constituency")
    booths = relationship("VotingBooth", back_populates="constituency")

class Voter(Base):
    __tablename__ = "VOTER"
    voter_id = Column(Integer, primary_key=True, autoincrement=True)
    voter_name = Column(String(100), nullable=False)
    dob = Column(Date, nullable=False)
    gender = Column(String(20), nullable=False)
    address = Column(String(300), nullable=False)
    constituency_id = Column(Integer, ForeignKey("CONSTITUENCY.constituency_id"), nullable=False)
    auth_pin = Column(String(255), nullable=False, default='123456')

    constituency = relationship("Constituency", back_populates="voters")
    votes = relationship("Vote", back_populates="voter", cascade="all, delete-orphan")
    phones = relationship("VoterPhone", back_populates="voter", cascade="all, delete-orphan")
    verification = relationship("Verification", back_populates="voter", uselist=False, cascade="all, delete-orphan")

class VoterPhone(Base):
    __tablename__ = "VOTER_PHONE"
    voter_id = Column(Integer, ForeignKey("VOTER.voter_id"), primary_key=True)
    phone_no = Column(String(15), primary_key=True)
    voter = relationship("Voter", back_populates="phones")

class Election(Base):
    __tablename__ = "ELECTION"
    election_id = Column(Integer, primary_key=True, autoincrement=True)
    election_name = Column(String(100), nullable=False)
    election_type = Column(String(50), nullable=False)
    election_date = Column(Date, nullable=False)

class Party(Base):
    __tablename__ = "PARTY"
    party_id = Column(Integer, primary_key=True, autoincrement=True)
    party_name = Column(String(100), nullable=False, unique=True)
    party_symbol = Column(String(100), nullable=False)

class Candidate(Base):
    __tablename__ = "CANDIDATE"
    candidate_id = Column(Integer, primary_key=True, autoincrement=True)
    candidate_name = Column(String(100), nullable=False)
    party_id = Column(Integer, ForeignKey("PARTY.party_id"))
    constituency_id = Column(Integer, ForeignKey("CONSTITUENCY.constituency_id"))
    election_id = Column(Integer, ForeignKey("ELECTION.election_id"))
    
    party = relationship("Party")
    constituency = relationship("Constituency", back_populates="candidates")

class VotingBooth(Base):
    __tablename__ = "VOTING_BOOTH"
    booth_id = Column(Integer, primary_key=True, autoincrement=True)
    constituency_id = Column(Integer, ForeignKey("CONSTITUENCY.constituency_id"))
    venue = Column(String(300), nullable=False)
    constituency = relationship("Constituency", back_populates="booths")

class Vote(Base):
    __tablename__ = "VOTE"
    vote_id = Column(Integer, primary_key=True, autoincrement=True)
    voter_id = Column(Integer, ForeignKey("VOTER.voter_id"), nullable=False)
    candidate_id = Column(Integer, ForeignKey("CANDIDATE.candidate_id"))
    election_id = Column(Integer, ForeignKey("ELECTION.election_id"))
    vote_time = Column(DateTime, nullable=False)
    
    __table_args__ = (UniqueConstraint('voter_id', 'election_id', name='_voter_election_uc'),)
    
    voter = relationship("Voter", back_populates="votes")
    candidate = relationship("Candidate")

class Verification(Base):
    __tablename__ = "VERIFICATION"
    verification_id = Column(Integer, primary_key=True, autoincrement=True)
    voter_id = Column(Integer, ForeignKey("VOTER.voter_id"), unique=True, nullable=False)
    verification_status = Column(String(50), nullable=False)
    verification_time = Column(DateTime, nullable=False)
    voter = relationship("Voter", back_populates="verification")

class Results(Base):
    __tablename__ = "RESULTS"
    result_id = Column(Integer, primary_key=True, autoincrement=True)
    election_id = Column(Integer, ForeignKey("ELECTION.election_id"))
    constituency_id = Column(Integer, ForeignKey("CONSTITUENCY.constituency_id"))
    total_votes = Column(Integer, nullable=False, default=0)
    
    __table_args__ = (UniqueConstraint('election_id', 'constituency_id', name='_election_constituency_uc'),)

class CampaignEvent(Base):
    __tablename__ = "CAMPAIGN_EVENT"
    event_id = Column(Integer, primary_key=True, autoincrement=True)
    candidate_id = Column(Integer, ForeignKey("CANDIDATE.candidate_id"))
    party_id = Column(Integer, ForeignKey("PARTY.party_id"))
    description = Column(String(400), nullable=False)

class EventFund(Base):
    __tablename__ = "EVENT_FUND"
    fund_id = Column(Integer, primary_key=True, autoincrement=True)
    event_id = Column(Integer, ForeignKey("CAMPAIGN_EVENT.event_id"))
    candidate_id = Column(Integer, ForeignKey("CANDIDATE.candidate_id"))
    amount = Column(DECIMAL(12, 2), nullable=False)
    fund_date = Column(Date, nullable=False)

class ContestsIn(Base):
    __tablename__ = "CONTESTS_IN"
    candidate_id = Column(Integer, ForeignKey("CANDIDATE.candidate_id"), primary_key=True)
    constituency_id = Column(Integer, ForeignKey("CONSTITUENCY.constituency_id"), primary_key=True)
    nomination_date = Column(Date, nullable=False)

class Participates(Base):
    __tablename__ = "PARTICIPATES"
    candidate_id = Column(Integer, ForeignKey("CANDIDATE.candidate_id"), primary_key=True)
    election_id = Column(Integer, ForeignKey("ELECTION.election_id"), primary_key=True)

class EventDate(Base):
    __tablename__ = "EVENT_DATE"
    event_id = Column(Integer, ForeignKey("CAMPAIGN_EVENT.event_id"), primary_key=True)
    event_date = Column(Date, primary_key=True)

class EventLocation(Base):
    __tablename__ = "EVENT_LOCATION"
    event_id = Column(Integer, ForeignKey("CAMPAIGN_EVENT.event_id"), primary_key=True)
    event_location = Column(String(100), primary_key=True)
