import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShieldCheck, Users, BarChart3, Settings, LogOut, Search, Plus, Trash2, Edit, Flag, MapPin, UserPlus, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('voters'); // 'voters', 'candidates', 'parties', 'constituencies'
  const [stats, setStats] = useState(null);
  
  // Data states
  const [voters, setVoters] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [parties, setParties] = useState([]);
  const [constituencies, setConstituencies] = useState([]);
  
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showVoteModal, setShowVoteModal] = useState(false);
  const [voterToVoteFor, setVoterToVoteFor] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchStats();
    fetchAllData();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/api/stats`);
      setStats(res.data);
    } catch (e) { console.error(e); }
  };

  const fetchAllData = async () => {
    try {
      const vRes = await axios.get(`http://localhost:8000/api/admin/voters`);
      setVoters(vRes.data);
      const cRes = await axios.get(`http://localhost:8000/api/admin/candidates`);
      setCandidates(cRes.data);
      const pRes = await axios.get(`http://localhost:8000/api/admin/parties`);
      setParties(pRes.data);
      const coRes = await axios.get(`http://localhost:8000/api/admin/constituencies`);
      setConstituencies(coRes.data);
    } catch (e) { console.error(e); }
  };

  const handleLogout = () => navigate('/login');

  const openModal = (item = null) => {
    setEditingItem(item);
    if (activeTab === 'voters') {
      setFormData(item ? { ...item, dob: item.dob } : { voter_name: '', dob: '', gender: 'Male', address: '', constituency_id: constituencies[0]?.constituency_id || '', auth_pin: '123456' });
    } else if (activeTab === 'candidates') {
      setFormData(item ? { ...item } : { candidate_name: '', party_id: parties[0]?.party_id || '', constituency_id: constituencies[0]?.constituency_id || '', election_id: 1 });
    } else if (activeTab === 'parties') {
      setFormData(item ? { ...item } : { party_name: '', party_symbol: '' });
    } else if (activeTab === 'constituencies') {
      setFormData(item ? { ...item } : { constituency_name: '', state_name: '', constituency_type: 'Lok Sabha' });
    }
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      let url = `http://localhost:8000/api/admin/${activeTab}`;
      if (editingItem) {
        const idKey = activeTab === 'voters' ? 'id' : (activeTab === 'candidates' ? 'candidate_id' : (activeTab === 'parties' ? 'party_id' : 'constituency_id'));
        await axios.put(`${url}/${editingItem[idKey]}`, formData);
      } else {
        await axios.post(url, formData);
      }
      setShowModal(false);
      fetchAllData();
      fetchStats();
    } catch (err) {
      alert("Error saving data. Please check your inputs.");
      console.error(err);
    }
  };

  const handleDelete = (item) => {
    setItemToDelete(item);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      const idKey = activeTab === 'voters' ? 'id' : (activeTab === 'candidates' ? 'candidate_id' : (activeTab === 'parties' ? 'party_id' : 'constituency_id'));
      const id = itemToDelete[idKey];
      await axios.delete(`http://localhost:8000/api/admin/${activeTab}/${id}`);
      setShowDeleteConfirm(false);
      setItemToDelete(null);
      fetchAllData();
      fetchStats();
    } catch (err) {
      alert("Error deleting item.");
      console.error(err);
    }
  };

  const handleRecordVote = (voter) => {
    setVoterToVoteFor(voter);
    setSelectedCandidateId("");
    setShowVoteModal(true);
  };

  const confirmOfflineVote = async () => {
    if (!voterToVoteFor || !selectedCandidateId) return;
    try {
      await axios.post(`http://localhost:8000/api/admin/voters/${voterToVoteFor.id}/record-vote`, {
        candidate_id: parseInt(selectedCandidateId),
        election_id: 1
      });
      setShowVoteModal(false);
      setVoterToVoteFor(null);
      fetchAllData();
      fetchStats();
    } catch (err) {
      alert("Error recording vote. Ensure voter hasn't already voted.");
    }
  };

  if (!stats) return <div style={{padding:'40px', textAlign:'center', fontSize:'1.2rem'}}>Loading Bharat Nirvachan Portal...</div>;

  const getSingular = (tab) => {
    const map = {
        'voters': 'Voter',
        'candidates': 'Candidate',
        'parties': 'Party',
        'constituencies': 'Constituency'
    };
    return map[tab] || tab;
  };

  const dataToDisplay = (activeTab === 'voters' ? voters : activeTab === 'candidates' ? candidates : activeTab === 'parties' ? parties : constituencies) || [];
  const filteredData = dataToDisplay.filter(item => JSON.stringify(item).toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar" style={{ width: '280px' }}>
        <div className="sidebar-header" style={{ color: '#0f172a' }}>
          <ShieldCheck color="#f59e0b" size={28} />
          <div>
            <div style={{fontSize:'1.1rem', fontWeight:700}}>Bharat Nirvachan</div>
            <div style={{fontSize:'0.7rem', color:'#64748b'}}>ADMINISTRATION PORTAL</div>
          </div>
        </div>
        <div className="sidebar-nav">
          <button className={`nav-item ${activeTab === 'voters' ? 'active' : ''}`} onClick={() => setActiveTab('voters')}>
            <Users size={20} /> Voter Registry
          </button>
          <button className={`nav-item ${activeTab === 'candidates' ? 'active' : ''}`} onClick={() => setActiveTab('candidates')}>
            <UserPlus size={20} /> Candidates
          </button>
          <button className={`nav-item ${activeTab === 'parties' ? 'active' : ''}`} onClick={() => setActiveTab('parties')}>
            <Flag size={20} /> Political Parties
          </button>
          <button className={`nav-item ${activeTab === 'constituencies' ? 'active' : ''}`} onClick={() => setActiveTab('constituencies')}>
            <MapPin size={20} /> Constituencies
          </button>
        </div>
        <div style={{ padding: '24px', marginTop:'auto' }}>
          <a href="#" className="nav-item"><Settings size={20} /> Settings</a>
          <button className="nav-item" onClick={handleLogout} style={{width:'100%', background:'none', border:'none', cursor:'pointer'}}><LogOut size={20} /> Logout</button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <header style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ color: 'var(--primary)', marginBottom:'4px', textTransform:'capitalize' }}>
              {activeTab.replace('_', ' ')} Management
            </h1>
            <div style={{ display:'flex', gap:'20px', fontSize:'0.9rem', color:'#64748b' }}>
                <span>Total Voters: <strong>{stats.total_eligible}</strong></span>
                <span>Votes Cast: <strong>{stats.total_votes_recorded}</strong></span>
                <span>Turnout: <strong style={{color:'#16a34a'}}>{stats.turnout_percentage}%</strong></span>
            </div>
          </div>
          <div style={{display:'flex', gap:'12px'}}>
             <button className="btn btn-accent" onClick={() => openModal()}>+ New {getSingular(activeTab)}</button>
          </div>
        </header>

        <div className="card">
          <div style={{ display:'flex', gap:'16px', marginBottom: '24px' }}>
            <div style={{ flex: 1, position:'relative' }}>
              <Search size={18} color="#94a3b8" style={{position:'absolute', left:'16px', top:'12px'}}/>
              <input 
                type="text" 
                placeholder={`Search ${activeTab}...`} 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width:'100%', padding:'12px 12px 12px 48px', border:'1px solid var(--border)', borderRadius:'8px' }}
              />
            </div>
          </div>

          <table style={{ width:'100%', textAlign:'left', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'2px solid #f1f5f9', color:'#64748b', fontSize:'0.8rem', fontWeight:700 }}>
                {activeTab === 'voters' && <>
                    <th style={{padding:'12px 8px'}}>VOTER ID</th>
                    <th style={{padding:'12px 8px'}}>NAME</th>
                    <th style={{padding:'12px 8px'}}>GENDER</th>
                    <th style={{padding:'12px 8px'}}>CONSTITUENCY</th>
                    <th style={{padding:'12px 8px'}}>STATUS</th>
                </>}
                {activeTab === 'candidates' && <>
                    <th style={{padding:'12px 8px'}}>ID</th>
                    <th style={{padding:'12px 8px'}}>NAME</th>
                    <th style={{padding:'12px 8px'}}>PARTY</th>
                    <th style={{padding:'12px 8px'}}>CONSTITUENCY</th>
                </>}
                {activeTab === 'parties' && <>
                    <th style={{padding:'12px 8px'}}>ID</th>
                    <th style={{padding:'12px 8px'}}>PARTY NAME</th>
                    <th style={{padding:'12px 8px'}}>SYMBOL</th>
                </>}
                {activeTab === 'constituencies' && <>
                    <th style={{padding:'12px 8px'}}>ID</th>
                    <th style={{padding:'12px 8px'}}>NAME</th>
                    <th style={{padding:'12px 8px'}}>STATE</th>
                    <th style={{padding:'12px 8px'}}>TYPE</th>
                </>}
                <th style={{padding:'12px 8px', textAlign:'right'}}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item) => {
                  const idKey = activeTab === 'voters' ? 'id' : (activeTab === 'candidates' ? 'candidate_id' : (activeTab === 'parties' ? 'party_id' : 'constituency_id'));
                  return (
                    <tr key={item[idKey]} style={{ borderBottom:'1px solid #f8fafc', transition:'all 0.2s' }}>
                      {activeTab === 'voters' && <>
                        <td style={{padding:'16px 8px', fontWeight:600, color:'#ea580c'}}>{item.voter_id_display}</td>
                        <td style={{padding:'16px 8px', fontWeight:500}}>{item.name}</td>
                        <td style={{padding:'16px 8px', color:'#64748b'}}>{item.gender}</td>
                        <td style={{padding:'16px 8px', color:'#64748b'}}>{item.constituency}</td>
                        <td style={{padding:'16px 8px'}}>
                            <span style={{
                                background: item.status === 'VERIFIED' ? '#dcfce7' : '#ffedd5',
                                color: item.status === 'VERIFIED' ? '#16a34a' : '#ea580c',
                                padding:'4px 10px', borderRadius:'12px', fontSize:'0.75rem', fontWeight:600
                            }}>{item.status}</span>
                        </td>
                      </>}
                      {activeTab === 'candidates' && <>
                        <td style={{padding:'16px 8px', color:'#64748b'}}>{item.candidate_id}</td>
                        <td style={{padding:'16px 8px', fontWeight:500}}>{item.name}</td>
                        <td style={{padding:'16px 8px', color:'#ea580c', fontWeight:600}}>{item.party}</td>
                        <td style={{padding:'16px 8px', color:'#64748b'}}>{item.constituency}</td>
                      </>}
                      {activeTab === 'parties' && <>
                        <td style={{padding:'16px 8px', color:'#64748b'}}>{item.party_id}</td>
                        <td style={{padding:'16px 8px', fontWeight:500}}>{item.party_name}</td>
                        <td style={{padding:'16px 8px'}}><span className="badge">{item.party_symbol}</span></td>
                      </>}
                      {activeTab === 'constituencies' && <>
                        <td style={{padding:'16px 8px', color:'#64748b'}}>{item.constituency_id}</td>
                        <td style={{padding:'16px 8px', fontWeight:500}}>{item.constituency_name}</td>
                        <td style={{padding:'16px 8px'}}>{item.state_name}</td>
                        <td style={{padding:'16px 8px', fontSize:'0.8rem'}}>{item.constituency_type}</td>
                      </>}
                      <td style={{padding:'16px 8px', textAlign:'right'}}>
                        <div style={{display:'flex', gap:'8px', justifyContent:'flex-end'}}>
                            {activeTab === 'voters' && item.status === 'PENDING' && (
                                <button onClick={() => handleRecordVote(item)} style={{background:'none', border:'none', color:'#16a34a', cursor:'pointer'}} title="Record Offline Vote"><CheckCircle size={16}/></button>
                            )}
                            <button onClick={() => openModal(item)} style={{background:'none', border:'none', color:'#64748b', cursor:'pointer'}}><Edit size={16}/></button>
                            <button onClick={() => handleDelete(item)} style={{background:'none', border:'none', color:'#ef4444', cursor:'pointer'}}><Trash2 size={16}/></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CRUD Modal */}
      {showModal && (
        <div className="modal-overlay" style={{
            position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.5)', 
            display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, backdropFilter:'blur(4px)'
        }}>
            <div className="modal-content" style={{
                background:'white', padding:'32px', borderRadius:'16px', width:'100%', maxWidth:'500px',
                boxShadow:'0 20px 25px -5px rgba(0,0,0,0.1)', maxHeight:'90vh', overflowY:'auto'
            }}>
                <h2 style={{marginBottom:'24px'}}>{editingItem ? 'Update' : 'Create New'} {getSingular(activeTab)}</h2>
                <form onSubmit={handleSave}>
                    {activeTab === 'voters' && (
                        <div style={{display:'grid', gap:'16px'}}>
                            <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Full Name</label>
                                <input required className="input" type="text" value={formData.voter_name || ''} onChange={(e) => setFormData({...formData, voter_name: e.target.value})} />
                            </div>
                            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px'}}>
                                <div>
                                    <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Date of Birth</label>
                                    <input required className="input" type="date" value={formData.dob || ''} onChange={(e) => setFormData({...formData, dob: e.target.value})} />
                                </div>
                                <div>
                                    <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Gender</label>
                                    <select className="input" value={formData.gender || 'Male'} onChange={(e) => setFormData({...formData, gender: e.target.value})}>
                                        <option>Male</option>
                                        <option>Female</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Residential Address</label>
                                <textarea required className="input" rows="2" value={formData.address || ''} onChange={(e) => setFormData({...formData, address: e.target.value})} />
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Constituency</label>
                                <select required className="input" value={formData.constituency_id || ''} onChange={(e) => setFormData({...formData, constituency_id: e.target.value})}>
                                    <option value="">Select Constituency</option>
                                    {constituencies.map(c => <option key={c.constituency_id} value={c.constituency_id}>{c.constituency_name}</option>)}
                                </select>
                            </div>
                        </div>
                    )}

                    {activeTab === 'candidates' && (
                        <div style={{display:'grid', gap:'16px'}}>
                             <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Candidate Name</label>
                                <input required className="input" type="text" value={formData.candidate_name || ''} onChange={(e) => setFormData({...formData, candidate_name: e.target.value})} />
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Political Party</label>
                                <select required className="input" value={formData.party_id || ''} onChange={(e) => setFormData({...formData, party_id: e.target.value})}>
                                    <option value="">Select Party</option>
                                    {parties.map(p => <option key={p.party_id} value={p.party_id}>{p.party_name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Constituency</label>
                                <select required className="input" value={formData.constituency_id || ''} onChange={(e) => setFormData({...formData, constituency_id: e.target.value})}>
                                    <option value="">Select Constituency</option>
                                    {constituencies.map(c => <option key={c.constituency_id} value={c.constituency_id}>{c.constituency_name}</option>)}
                                </select>
                            </div>
                        </div>
                    )}

                    {activeTab === 'parties' && (
                        <div style={{display:'grid', gap:'16px'}}>
                             <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Party Name</label>
                                <input required className="input" type="text" value={formData.party_name || ''} onChange={(e) => setFormData({...formData, party_name: e.target.value})} />
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Symbol (Emoji or Text)</label>
                                <input required className="input" type="text" value={formData.party_symbol || ''} onChange={(e) => setFormData({...formData, party_symbol: e.target.value})} />
                            </div>
                        </div>
                    )}

                    {activeTab === 'constituencies' && (
                        <div style={{display:'grid', gap:'16px'}}>
                             <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Constituency Name</label>
                                <input required className="input" type="text" value={formData.constituency_name || ''} onChange={(e) => setFormData({...formData, constituency_name: e.target.value})} />
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>State</label>
                                <input required className="input" type="text" value={formData.state_name || ''} onChange={(e) => setFormData({...formData, state_name: e.target.value})} />
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'6px', fontSize:'0.85rem', fontWeight:600}}>Type</label>
                                <select className="input" value={formData.constituency_type || 'Lok Sabha'} onChange={(e) => setFormData({...formData, constituency_type: e.target.value})}>
                                    <option>Lok Sabha</option>
                                    <option>Vidhan Sabha</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <div style={{display:'flex', gap:'12px', marginTop:'32px'}}>
                        <button type="button" className="btn" style={{flex:1, background:'#f1f5f9'}} onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-accent" style={{flex:2}}>Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay" style={{
            position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.5)', 
            display:'flex', alignItems:'center', justifyContent:'center', zIndex:1100, backdropFilter:'blur(4px)'
        }}>
            <div className="modal-content" style={{
                background:'white', padding:'32px', borderRadius:'16px', width:'100%', maxWidth:'400px',
                boxShadow:'0 20px 25px -5px rgba(0,0,0,0.1)', textAlign: 'center'
            }}>
                <div style={{
                    width: '64px', height: '64px', background: '#fee2e2', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px'
                }}>
                    <Trash2 size={32} color="#ef4444" />
                </div>
                <h2 style={{marginBottom:'12px', fontSize: '1.25rem'}}>Delete {getSingular(activeTab)}?</h2>
                <p style={{color: '#64748b', marginBottom: '24px', fontSize: '0.95rem'}}>
                    Are you sure you want to delete this {getSingular(activeTab).toLowerCase()}? This action cannot be undone and may affect associated records.
                </p>
                <div style={{display:'flex', gap:'12px'}}>
                    <button className="btn" style={{flex:1, background:'#f1f5f9'}} onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                    <button className="btn" style={{flex:1, background:'#ef4444', color: 'white'}} onClick={confirmDelete}>Confirm Delete</button>
                </div>
            </div>
        </div>
      )}
      {/* Offline Vote Modal */}
      {showVoteModal && voterToVoteFor && (
        <div className="modal-overlay" style={{
            position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.5)', 
            display:'flex', alignItems:'center', justifyContent:'center', zIndex:1200, backdropFilter:'blur(4px)'
        }}>
            <div className="modal-content" style={{
                background:'white', padding:'32px', borderRadius:'16px', width:'100%', maxWidth:'450px',
                boxShadow:'0 20px 25px -5px rgba(0,0,0,0.1)'
            }}>
                <div style={{display:'flex', alignItems:'center', gap:'12px', marginBottom:'16px'}}>
                    <CheckCircle color="#16a34a" size={24} />
                    <h2 style={{fontSize:'1.25rem'}}>Record Offline Vote</h2>
                </div>
                <p style={{marginBottom:'20px', color:'#64748b', fontSize:'0.9rem'}}>
                    Recording an offline vote for <strong>{voterToVoteFor.name}</strong> ({voterToVoteFor.voter_id_display}). 
                    This will be recorded against the EVM physical record.
                </p>
                <div style={{marginBottom:'24px'}}>
                    <label style={{display:'block', marginBottom:'8px', fontSize:'0.85rem', fontWeight:600}}>Select Candidate (Constituency: {voterToVoteFor.constituency})</label>
                    <select 
                        className="input" 
                        value={selectedCandidateId} 
                        onChange={(e) => setSelectedCandidateId(e.target.value)}
                        required
                    >
                        <option value="">-- Choose Candidate --</option>
                        {candidates
                            .filter(c => c.constituency === voterToVoteFor.constituency)
                            .map(c => <option key={c.candidate_id} value={c.candidate_id}>{c.name} ({c.party})</option>)
                        }
                    </select>
                </div>
                <div style={{display:'flex', gap:'12px'}}>
                    <button className="btn" style={{flex:1, background:'#f1f5f9'}} onClick={() => setShowVoteModal(false)}>Cancel</button>
                    <button 
                        className="btn" 
                        style={{flex:1, background:'#16a34a', color:'white'}} 
                        onClick={confirmOfflineVote}
                        disabled={!selectedCandidateId}
                    >
                        Save Vote
                    </button>
                </div>
            </div>
        </div>
      )}

      <style>{`
        .input {
            width: 100%;
            padding: 10px 14px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            font-size: 0.95rem;
            outline: none;
            transition: border-color 0.2s;
        }
        .input:focus {
            border-color: #f97316;
        }
        .nav-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            border-radius: 10px;
            color: #475569;
            text-decoration: none;
            font-weight: 500;
            margin-bottom: 4px;
            transition: all 0.2s;
            border: none;
            background: none;
            width: 100%;
            text-align: left;
            cursor: pointer;
        }
        .nav-item:hover {
            background: #f8fafc;
            color: var(--primary);
        }
        .nav-item.active {
            background: #fff7ed;
            color: #ea580c;
        }
        .badge {
            background: #f1f5f9;
            padding: 2px 8px;
            border-radius: 6px;
            font-size: 0.8rem;
            color: #64748b;
        }
      `}</style>
    </div>
  );
}
