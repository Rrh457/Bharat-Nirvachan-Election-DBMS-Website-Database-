import sqlite3
conn = sqlite3.connect('election_v3.db')
c = conn.cursor()

print('=== Voter 34 ===')
c.execute('SELECT voter_id, voter_name, constituency_id FROM VOTER WHERE voter_id=34')
print(c.fetchall())

print('=== Vote by voter 34 ===')
c.execute('SELECT vote_id, voter_id, candidate_id, election_id FROM VOTE WHERE voter_id=34')
votes = c.fetchall()
print(votes)

if votes:
    cand_id = votes[0][2]
    print(f'=== Candidate {cand_id} detail ===')
    c.execute('SELECT candidate_id, candidate_name, constituency_id FROM CANDIDATE WHERE candidate_id=?', (cand_id,))
    print(c.fetchall())

print('=== All Constituencies ===')
c.execute('SELECT constituency_id, constituency_name FROM CONSTITUENCY')
print(c.fetchall())

print('=== Candidates with South Delhi ===')
c.execute('''SELECT c.candidate_id, c.candidate_name, c.constituency_id 
             FROM CANDIDATE c 
             WHERE c.constituency_id IN (SELECT constituency_id FROM CONSTITUENCY WHERE constituency_name="South Delhi")''')
print(c.fetchall())

conn.close()
