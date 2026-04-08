import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { LayoutDashboard, User, LogOut, CheckCircle, ShieldCheck, Trophy, Medal, TrendingUp, Circle, Flame, MapPin } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function VoterDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [votingView, setVotingView] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [ageData, setAgeData] = useState([]);
  const [localLeaderboard, setLocalLeaderboard] = useState([]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const pRes = await axios.get(`http://localhost:8000/api/voter/${user.voter_id}`);
        setProfile(pRes.data);
        const sRes = await axios.get(`http://localhost:8000/api/stats`);
        setStats(sRes.data);
        const ageRes = await axios.get(`http://localhost:8000/api/age-participation`);
        setAgeData(ageRes.data);
        const localRes = await axios.get(`http://localhost:8000/api/voter/${user.voter_id}/constituency-leaderboard`);
        setLocalLeaderboard(localRes.data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchData();
  }, [user, navigate]);

  const fetchCandidates = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/api/voter/${user.voter_id}/candidates`);
      setCandidates(res.data);
      setVotingView(true);
    } catch (e) {
      console.error(e);
    }
  };

  const castVote = async () => {
    if(!selectedCandidate) return;
    try {
      await axios.post(`http://localhost:8000/api/voter/${user.voter_id}/vote`, {
        candidate_id: parseInt(selectedCandidate),
        election_id: 1 // Default Lok Sabha
      });
      window.location.reload(); // Quick refresh to update state
    } catch (e) {
      alert("Failed or already voted!");
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!profile || !stats) return <div style={{padding:'40px'}}>Loading Bharat Nirvachan Data...</div>;

  const avatarSrc = profile.gender === 'Female' ? '/female_avatar.svg' : '/male_avatar.svg';

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <ShieldCheck color="#f26419" size={28} />
          Bharat Nirvachan
        </div>
        <div className="sidebar-nav">
          <a href="#" className="nav-item active" onClick={()=>setVotingView(false)}><LayoutDashboard size={20} /> Voter Dashboard</a>
        </div>
        <div style={{ padding: '24px' }}>
          {!profile.has_voted && !votingView && (
            <button className="btn btn-primary" style={{ width: '100%', marginBottom: '12px', background: '#16a34a' }} onClick={fetchCandidates}>
              Cast Vote Now
            </button>
          )}
          <button onClick={handleLogout} className="btn" style={{ width: '100%', display: 'flex', gap: '8px', alignItems: 'center', justifyContent:'center', border: '1px solid var(--border)' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="main-content">

        <div style={{ marginBottom: '32px', borderLeft: '4px solid var(--accent)', paddingLeft: '16px' }}>
          <h1 style={{ color: 'var(--primary)' }}>Voter Dashboard</h1>
          <p style={{ color: '#64748b' }}>Welcome back, Citizen. Your participation strengthens the world's largest democracy.</p>
        </div>

        {votingView && !profile.has_voted ? (
          <div className="card" style={{ border: '2px solid var(--accent)' }}>
            <h2>Record Ballot</h2>
            <p style={{marginBottom:'20px'}}>Select your Official Nominee for {profile.constituency_name}</p>
            <div className="input-group">
                <select onChange={(e)=>setSelectedCandidate(e.target.value)} value={selectedCandidate}>
                    <option value="" disabled>Choose Official Nominee v</option>
                    {candidates.map(c => <option key={c.candidate_id} value={c.candidate_id}>{c.name} - {c.party} ({c.symbol})</option>)}
                </select>
            </div>
            <button className="btn btn-primary" style={{background:'#16a34a'}} onClick={castVote}>AUTHENTICATE & RECORD</button>
            <button className="btn" onClick={()=>setVotingView(false)} style={{marginLeft: '10px'}}>Cancel</button>
            <p style={{ fontSize:'0.8rem', opacity:0.8, marginTop:'10px' }}>Biometric encryption active. All records are immutable and timestamped.</p>
          </div>
        ) : (
        <div style={{ display: 'flex', gap: '24px', alignItems: 'stretch', marginBottom: '24px' }}>
          <div className="card" style={{ flex: 2, display: 'flex', gap: '24px', alignItems: 'center' }}>
            <div style={{ width: '120px', height: '120px', borderRadius: '8px', background: '#e2e8f0', overflow: 'hidden' }}>
              <img src={avatarSrc} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>FULL NAME</div>
                <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.2rem' }}>{profile.name}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>EPIC NUMBER (VOTER ID)</div>
                <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.2rem' }}>{profile.voter_id}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>DATE OF BIRTH</div>
                <div style={{ fontWeight: 600 }}>{profile.dob}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>GENDER</div>
                <div style={{ fontWeight: 600 }}>{profile.gender}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>ASSEMBLY CONSTITUENCY</div>
                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                   {profile.constituency_name} 
                   <CheckCircle size={16} color="var(--success)" />
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ flex: 1, background: '#f8fafc', border: '1px dashed #cbd5e1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {profile.has_voted ? (
                <>
                <div style={{ background: '#dcfce7', padding: '16px', borderRadius: '50%', marginBottom: '16px' }}>
                    <CheckCircle size={32} color="#16a34a" />
                </div>
                <h3 style={{ color: 'var(--primary)', marginBottom: '4px' }}>Vote Recorded</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '16px' }}>General Elections 2025</p>
                <button className="btn btn-primary" style={{ width: '100%' }}>Authenticated</button>
                </>
            ) : (
                <>
                <div style={{ background: '#ffedd5', padding: '16px', borderRadius: '50%', marginBottom: '16px' }}>
                    <ShieldCheck size={32} color="#f97316" />
                </div>
                <h3 style={{ color: 'var(--primary)', marginBottom: '4px' }}>Pending Vote</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '16px', textAlign:'center' }}>General Elections 2025 Requires your cast</p>
                <button className="btn btn-accent" style={{ width: '100%' }} onClick={fetchCandidates}>Cast Vote Now</button>
                </>
            )}
          </div>
        </div>
        )}
        {/* ── Section separator ── */}
        <div style={{ marginBottom: '48px' }}></div>

        {/* Local Constituency & Age Participation Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginBottom: '48px' }}>

            {/* ── Constituency Battle Card ── */}
            <div style={{
                borderRadius: '20px', overflow: 'hidden',
                boxShadow: '0 10px 40px rgba(0,0,128,0.12)',
                border: '1px solid rgba(0,0,128,0.1)', background: 'white'
            }}>
                <div style={{
                    background: 'linear-gradient(135deg, #000080 0%, #1e3a8a 100%)',
                    padding: '20px 24px', display: 'flex',
                    alignItems: 'center', justifyContent: 'space-between'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                            width: '40px', height: '40px', background: 'rgba(255,255,255,0.15)',
                            borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <MapPin size={20} color="white" />
                        </div>
                        <div>
                            <h3 style={{ color: 'white', fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>
                                {profile.constituency_name} Battle
                            </h3>
                            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem', margin: 0 }}>
                                Live local vote distribution
                            </p>
                        </div>
                    </div>
                    <div style={{
                        background: '#FF9933', color: 'white', fontSize: '0.65rem',
                        fontWeight: 800, letterSpacing: '1.5px', padding: '5px 12px',
                        borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '5px'
                    }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'white', display: 'inline-block' }}></span>
                        LIVE
                    </div>
                </div>
                <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {localLeaderboard.length > 0 ? localLeaderboard.map((cand, idx) => {
                        const styles = [
                            { bg: '#fff7ed', border: '#fed7aa', badge: '#FF9933', text: '#c2410c' },
                            { bg: '#eff6ff', border: '#bfdbfe', badge: '#1e3a8a', text: '#1d4ed8' },
                            { bg: '#f0fdf4', border: '#bbf7d0', badge: '#138808', text: '#15803d' },
                        ];
                        const s = styles[idx] || styles[2];
                        const medals = ['🥇', '🥈', '🥉'];
                        return (
                            <div key={idx} style={{
                                display: 'flex', alignItems: 'center', gap: '14px',
                                padding: '14px 16px', borderRadius: '14px',
                                background: s.bg, border: `1px solid ${s.border}`,
                                transition: 'box-shadow 0.2s'
                            }}>
                                <div style={{
                                    minWidth: '44px', height: '44px', borderRadius: '50%',
                                    background: s.badge, color: 'white', fontWeight: 900,
                                    fontSize: '1.3rem', display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', boxShadow: `0 4px 12px ${s.badge}55`
                                }}>
                                    {medals[idx]}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem' }}>{cand.name}</div>
                                    <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        {cand.party} · {cand.symbol}
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontWeight: 900, fontSize: '1.5rem', color: s.text, lineHeight: 1 }}>{cand.votes}</div>
                                    <div style={{ fontSize: '0.6rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Votes</div>
                                </div>
                            </div>
                        );
                    }) : (
                        <div style={{
                            textAlign: 'center', padding: '40px 20px',
                            background: '#f8fafc', borderRadius: '16px', border: '2px dashed #e2e8f0'
                        }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🗳️</div>
                            <div style={{ fontWeight: 700, color: '#475569', marginBottom: '6px' }}>No Votes Yet</div>
                            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                                Be the first to vote in {profile.constituency_name}!
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Demographic Pulse Card ── */}
            <div style={{
                borderRadius: '20px', overflow: 'hidden',
                boxShadow: '0 10px 40px rgba(255,153,51,0.12)',
                border: '1px solid rgba(255,153,51,0.15)', background: 'white'
            }}>
                <div style={{
                    background: 'linear-gradient(135deg, #FF9933 0%, #f97316 100%)',
                    padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '12px'
                }}>
                    <div style={{
                        width: '40px', height: '40px', background: 'rgba(255,255,255,0.2)',
                        borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <TrendingUp size={20} color="white" />
                    </div>
                    <div>
                        <h3 style={{ color: 'white', fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>Demographic Pulse</h3>
                        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem', margin: 0 }}>Voter registration by age group</p>
                    </div>
                </div>

                <div style={{ padding: '20px 24px' }}>
                    {ageData.length > 0 ? (() => {
                        const total = ageData.reduce((acc, cur) => acc + cur.voters, 0);
                        const maxVoters = Math.max(...ageData.map(o => o.voters));
                        const groupColors = ['#FF9933', '#000080', '#138808', '#7c3aed'];
                        const maxGroup = ageData.reduce((prev, cur) => prev.voters > cur.voters ? prev : cur, ageData[0]);
                        return (
                            <>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
                                    {ageData.map((entry, idx) => {
                                        const pct = total > 0 ? ((entry.voters / total) * 100).toFixed(1) : 0;
                                        const isMax = entry.voters === maxVoters && maxVoters > 0;
                                        return (
                                            <div key={idx}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                                    <span style={{ fontWeight: isMax ? 800 : 600, color: isMax ? groupColors[idx] : '#475569', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: groupColors[idx], display: 'inline-block' }}></span>
                                                        Age {entry.age_group} {isMax ? '🔥' : ''}
                                                    </span>
                                                    <span style={{ fontWeight: isMax ? 800 : 600, color: isMax ? groupColors[idx] : '#64748b', fontSize: '0.85rem' }}>
                                                        {entry.voters} voters · {pct}%
                                                    </span>
                                                </div>
                                                <div style={{ background: '#f1f5f9', borderRadius: '999px', height: '10px', overflow: 'hidden' }}>
                                                    <div style={{
                                                        width: `${pct}%`, height: '100%', borderRadius: '999px',
                                                        background: isMax ? `linear-gradient(90deg, ${groupColors[idx]}, ${groupColors[idx]}cc)` : `${groupColors[idx]}44`,
                                                        boxShadow: isMax ? `0 0 10px ${groupColors[idx]}88` : 'none',
                                                        transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)'
                                                    }}></div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                {maxGroup && maxGroup.voters > 0 && (
                                    <div style={{
                                        background: 'linear-gradient(135deg, #fff7ed, #ffedd5)',
                                        border: '1px solid #fed7aa', borderLeft: '4px solid #FF9933',
                                        borderRadius: '12px', padding: '14px 16px',
                                        display: 'flex', alignItems: 'flex-start', gap: '10px'
                                    }}>
                                        <Flame size={18} color="#FF9933" style={{ flexShrink: 0, marginTop: '2px' }} />
                                        <div>
                                            <div style={{ fontWeight: 700, color: '#9a3412', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' }}>
                                                Top Insight
                                            </div>
                                            <div style={{ fontSize: '0.88rem', color: '#7c2d12', lineHeight: 1.5 }}>
                                                The <strong style={{ color: '#c2410c' }}>Age {maxGroup.age_group}</strong> group leads with <strong>{((maxGroup.voters / total) * 100).toFixed(1)}%</strong> of registered voters in this election.
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        );
                    })() : (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📊</div>
                            <div>Awaiting demographic data...</div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="stats-grid" style={{ marginTop: '48px', marginBottom: '48px' }}>
          <div className="stat-card">
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Total Votes Cast</div>
            <div className="stat-value">{stats.total_votes_recorded} <span style={{fontSize:'1rem', color:'#16a34a', fontWeight:600}}>LIVE</span></div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Turnout Percentage</div>
            <div className="stat-value">{stats.turnout_percentage}%</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Eligible Electors</div>
            <div className="stat-value">{(stats.total_eligible / 10).toFixed(1)} M</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '48px' }}>
            {/* Leading Party Card */}
            <div className="card" style={{ 
                background: 'linear-gradient(135deg, var(--navy) 0%, #1e293b 100%)', 
                color: 'white', 
                border: 'none',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--saffron)' }}>
                        <TrendingUp size={20} />
                        <span style={{ fontWeight: 700, fontSize: '0.8rem', letterSpacing: '1px' }}>NATIONAL FRONT RUNNER</span>
                    </div>
                    {stats.leading_party ? (
                        <>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>{stats.leading_party.party}</h2>
                        <p style={{ opacity: 0.8, fontSize: '1rem' }}>Leading with {stats.leading_party.votes} total seats/votes</p>
                        </>
                    ) : (
                        <h2 style={{ fontSize: '2rem' }}>Awaiting Results...</h2>
                    )}
                </div>
                <div style={{ position: 'absolute', right: '-20px', bottom: '-20px', opacity: 0.1 }}>
                    <ShieldCheck size={180} />
                </div>
            </div>

            {/* Candidate Leaderboard Card */}
            <div className="card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <Trophy color="var(--saffron)" size={24} />
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Top Nominees (National)</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {stats.top_candidates && stats.top_candidates.map((cand, idx) => (
                        <div key={idx} style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px', 
                            padding: '12px', 
                            background: idx === 0 ? '#fff7ed' : '#f8fafc',
                            borderRadius: '10px',
                            border: idx === 0 ? '1px solid #fed7aa' : '1px solid #e2e8f0'
                        }}>
                            <div style={{ 
                                width: '32px', 
                                height: '32px', 
                                borderRadius: '50%', 
                                background: idx === 0 ? 'var(--saffron)' : (idx === 1 ? 'var(--navy)' : 'var(--green)'),
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '0.8rem'
                            }}>
                                {idx + 1}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>{cand.name}</div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{cand.party}</div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontWeight: 800, color: idx === 0 ? 'var(--saffron)' : 'var(--primary)' }}>{cand.votes}</div>
                                <div style={{ fontSize: '0.65rem', color: '#94a3b8', textTransform: 'uppercase' }}>Votes</div>
                            </div>
                        </div>
                    ))}
                    {(!stats.top_candidates || stats.top_candidates.length === 0) && (
                        <p style={{ textAlign: 'center', color: '#64748b', py: 4 }}>Counting in progress...</p>
                    )}
                </div>
            </div>
        </div>

        <div className="card" style={{ background: 'var(--primary)', color: 'white' }}>
          <h3 style={{ marginBottom: '16px' }}>National Notifications</h3>
          <div style={{ background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <CheckCircle size={24} color="#16a34a" />
            <div>
              <div style={{ fontWeight: 600 }}>Booth Authentication Complete</div>
              <div style={{ opacity: 0.8, fontSize: '0.9rem' }}>Digital logs synced with central server. Integrity confirmed.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
