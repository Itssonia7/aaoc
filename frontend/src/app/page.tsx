'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from './store';
import { useRouter } from 'next/navigation';
import { Brain, ShieldAlert } from 'lucide-react';

export default function Home() {
  const store = useStore();
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Register Form State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [targetExam, setTargetExam] = useState('GATE (Computer Science)');
  const [targetScore, setTargetScore] = useState(85);
  const [dailyHours, setDailyHours] = useState(6);

  useEffect(() => {
    setHydrated(true);
    // If user is already logged in, redirect straight to dashboard
    if (store.token) {
      router.push('/dashboard');
    }
  }, [store.token]);

  if (!hydrated) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await store.login(email, password);
    if (success) {
      router.push('/dashboard');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await store.registerUser({
      name: regName,
      email: regEmail,
      password: regPassword,
      target_exam: targetExam,
      target_score: targetScore,
      daily_study_hours: dailyHours
    });
    if (success) {
      router.push('/dashboard');
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
    }}>
      <div className="glass-panel animate-slide-up" style={{
        width: '100%',
        maxWidth: '450px',
        padding: '40px 30px',
        border: '1px solid rgba(99, 102, 241, 0.25)',
        boxShadow: '0 0 30px rgba(99, 102, 241, 0.1)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{
            display: 'inline-flex',
            padding: '12px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(6, 182, 212, 0.2))',
            marginBottom: '15px'
          }}>
            <Brain size={32} color="#6366f1" />
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '5px' }}>
            AAOC OPERATING SYSTEM
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Autonomous Academic Operations Center
          </p>
        </div>

        {store.error && (
          <div className="glass-panel" style={{
            padding: '12px',
            background: 'rgba(239, 68, 68, 0.15)',
            borderColor: 'rgba(239, 68, 68, 0.3)',
            color: '#f87171',
            borderRadius: '8px',
            fontSize: '0.85rem',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ShieldAlert size={16} />
            <span>{store.error}</span>
          </div>
        )}

        {!isRegistering ? (
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>EMAIL ADDRESS</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@aaoc.edu" 
                required
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>SECURITY KEY</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                required
              />
            </div>

            <button className="btn btn-primary" type="submit" style={{ width: '100%', padding: '12px' }} disabled={store.loading}>
              {store.loading ? 'COMPUTING SESSION...' : 'ENTER OPERATIONS CENTER'}
            </button>

            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Need credentials?{' '}
                <span 
                  onClick={() => { setIsRegistering(true); store.clearError(); }} 
                  style={{ color: 'var(--color-secondary)', cursor: 'pointer', fontWeight: 600 }}
                >
                  Create Profile
                </span>
              </p>
            </div>

            {/* Seeding Demo Alert */}
            <div className="glass-panel" style={{
              marginTop: '30px',
              padding: '14px',
              background: 'rgba(6, 182, 212, 0.08)',
              borderColor: 'rgba(6, 182, 212, 0.2)',
              fontSize: '0.8rem',
              borderRadius: '8px'
            }}>
              <div style={{ fontWeight: 600, color: 'var(--color-secondary)', marginBottom: '4px' }}>HACKATHON DEMO LOGIN:</div>
              <div style={{ color: 'var(--text-secondary)' }}>Email: <code style={{ color: 'var(--text-primary)' }}>student@aaoc.edu</code></div>
              <div style={{ color: 'var(--text-secondary)' }}>Password: <code style={{ color: 'var(--text-primary)' }}>password123</code></div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 600 }}>NAME</label>
              <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Alex Mercer" required />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 600 }}>EMAIL</label>
              <input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="alex@mit.edu" required />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 600 }}>PASSWORD</label>
              <input type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 600 }}>TARGET EXAM</label>
                <select value={targetExam} onChange={(e) => setTargetExam(e.target.value)}>
                  <option value="GATE (Computer Science)">GATE (CS)</option>
                  <option value="JEE (Advanced)">JEE (Mains+Adv)</option>
                  <option value="NEET (Pre-Medical)">NEET</option>
                  <option value="CAT (MBA Admissions)">CAT</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 600 }}>TARGET SCORE</label>
                <input type="number" value={targetScore} onChange={(e) => setTargetScore(parseInt(e.target.value))} placeholder="85" required />
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 600 }}>DAILY STUDY HOURS</label>
              <input type="number" value={dailyHours} onChange={(e) => setDailyHours(parseInt(e.target.value))} min={1} max={16} required />
            </div>

            <button className="btn btn-primary" type="submit" style={{ width: '100%', padding: '12px' }} disabled={store.loading}>
              {store.loading ? 'INITIALIZING TWIN...' : 'CREATE DIGITAL TWIN'}
            </button>

            <div style={{ marginTop: '16px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Already registered?{' '}
                <span 
                  onClick={() => { setIsRegistering(false); store.clearError(); }} 
                  style={{ color: 'var(--color-secondary)', cursor: 'pointer', fontWeight: 600 }}
                >
                  Login here
                </span>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
