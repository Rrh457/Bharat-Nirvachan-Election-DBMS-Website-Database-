import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Fingerprint, Lock, User, Landmark, Globe } from 'lucide-react';

export default function Login() {
  const [epic, setEpic] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const { login, adminLogin } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isAdmin) {
      if (await adminLogin(epic.trim().toLowerCase(), pin)) {
        navigate('/admin');
      } else {
        setError('Invalid Admin Credentials (Check username/password)');
      }
    } else {
      if (await login(epic, pin)) {
        navigate('/dashboard');
      } else {
        setError('Invalid EPIC Number or PIN');
      }
    }
  };

  return (
    <div className={`auth-container ${isAdmin ? 'theme-admin' : 'theme-voter'}`}>
      <div className="auth-card">
        <div className="auth-banner">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: 600, opacity: 0.9 }}>
                <Globe size={16} /> GOI OFFICIAL
            </div>
            <ShieldCheck size={28} />
          </div>
          
          <div style={{ margin: '40px 0' }}>
            <h1 style={{ fontSize: '3rem', lineHeight: 1.1, marginBottom: '24px', fontWeight: 800 }}>
              {isAdmin ? 'Guardians of\nDemocracy.' : 'Your Voice.\nYour Pride.\nYour Vote.'}
            </h1>
            <p style={{ opacity: 0.9, fontSize: '1.05rem', maxWidth: '320px', lineHeight: 1.5 }}>
              {isAdmin 
                ? 'Administrative access to the national electoral records and management systems.' 
                : 'Secure digital portal for citizens to participate in the world\'s largest democratic exercise.'}
            </p>
          </div>

          <div style={{ 
            padding: '20px', 
            background: 'rgba(255,255,255,0.15)', 
            borderRadius: '16px', 
            display: 'flex', 
            gap: '15px', 
            alignItems: 'center',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <Landmark size={24} />
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.8rem', letterSpacing: '1px' }}>ELECTION COMMISSION OF INDIA</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Digital Sovereignty & Integrity</div>
            </div>
          </div>
        </div>

        <div className="auth-form">
          <div style={{ 
              display: 'flex', 
              background: '#f1f5f9', 
              padding: '6px', 
              borderRadius: '12px', 
              marginBottom: '40px' 
          }}>
            <button 
              className="btn" 
              onClick={() => { setIsAdmin(false); setError(''); }}
              style={{
                  flex: 1, 
                  backgroundColor: !isAdmin ? 'white' : 'transparent', 
                  color: !isAdmin ? 'var(--navy)' : '#64748b', 
                  boxShadow: !isAdmin ? '0 4px 6px -1px rgba(0,0,0,0.1)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
              }}
            >
              <User size={16} /> Voter Login
            </button>
            <button 
              className="btn" 
              onClick={() => { setIsAdmin(true); setError(''); }}
              style={{
                  flex: 1, 
                  backgroundColor: isAdmin ? 'white' : 'transparent', 
                  color: isAdmin ? 'var(--saffron)' : '#64748b', 
                  boxShadow: isAdmin ? '0 4px 6px -1px rgba(0,0,0,0.1)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
              }}
            >
              <Lock size={16} /> Admin Portal
            </button>
          </div>

          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '1.8rem', color: '#0f172a', fontWeight: 800 }}>{isAdmin ? 'Admin Console' : 'Voter Identity'}</h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: '4px' }}>
              {isAdmin 
                ? 'Authorized personnel only. Access audit logs and registry.' 
                : 'National Identity verification required for access.'}
            </p>
          </div>

          {error && <div style={{ color: 'red', marginBottom: '16px', fontSize: '0.9rem' }}>{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label style={{ letterSpacing: '0.5px' }}>{isAdmin ? 'IDENTIFIER' : 'EPIC NUMBER'}</label>
              <input 
                className="input-pop"
                type="text" 
                placeholder={isAdmin ? "Username" : "e.g. ABC1234567"} 
                value={epic}
                onChange={(e) => setEpic(e.target.value)}
                required
              />
            </div>
            <div className="input-group" style={{ marginBottom: '32px' }}>
              <label style={{ letterSpacing: '0.5px' }}>{isAdmin ? 'SECURITY TOKEN' : 'SECURITY PIN'}</label>
              <input 
                className="input-pop"
                type="password" 
                placeholder="••••••••••••" 
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-tiranga" style={{ width: '100%', padding: '18px', fontSize: '1rem', letterSpacing: '1px' }}>
              {isAdmin ? 'AUTHENTICATE ADMIN' : 'SECURE ACCESS'}
            </button>
          </form>
          
          <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '0.8rem', color: '#94a3b8' }}>
            © {new Date().getFullYear()} National Informatics Centre. All Rights Reserved.
          </div>
        </div>
      </div>
    </div>
  );
}
