'use client';

import React from 'react';
import { useStore } from '../../store';
import Header from '../../../components/Header';
import { UserCheck } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const store = useStore();

  return (
    <>
      <Header title="Dashboard" />
      <div style={{ padding: '40px', overflowY: 'auto' }} className="animate-fade-in">
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px' }}>
          
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Welcome Card */}
            <div className="glass-panel" style={{
              padding: '30px',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(6, 182, 212, 0.05) 100%)',
              borderColor: 'rgba(99, 102, 241, 0.3)',
            }}>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '8px' }}>
                Welcome to the Operations Deck, {store.user?.name || 'Alex Mercer'}!
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5', maxWidth: '600px', marginBottom: '20px' }}>
                The Autonomous Academic Operations Center is actively monitoring your profile. 
                Upload mock exam transcripts to execute the supervisor orchestration pipeline.
              </p>
              
              <div style={{ display: 'flex', gap: '30px' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>TARGET EXAM</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
                    {store.user?.target_exam || 'GATE CS'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>TARGET EXAM SCORE</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {store.twin?.goal_state?.predicted_exam_score || '85'} / 100
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>TWIN SYNC STATE</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-success)' }}>SYNCHRONIZED</div>
                </div>
              </div>
            </div>

            {/* Score Projection Visualizer */}
            <div className="glass-panel" style={{ padding: '30px' }}>
              <div style={{ display: 'flex', justifyContext: 'space-between', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>PREDICTED TWIN PERFORMANCE TRAJECTORY</h3>
                <span className="badge badge-secondary">Forecast Vector</span>
              </div>

              {/* SVG Custom Chart */}
              <div style={{ width: '100%', height: '220px', background: 'rgba(3, 7, 18, 0.3)', borderRadius: '12px', padding: '10px', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <svg width="100%" height="100%" viewBox="0 0 500 150" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="primaryGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.4"/>
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0"/>
                      </linearGradient>
                      <linearGradient id="successGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-success)" stopOpacity="0.4"/>
                        <stop offset="100%" stopColor="var(--color-success)" stopOpacity="0"/>
                      </linearGradient>
                    </defs>
                    
                    {/* Horizontal Grid lines */}
                    <line x1="0" y1="37.5" x2="500" y2="37.5" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="5,5" />
                    <line x1="0" y1="75" x2="500" y2="75" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="5,5" />
                    <line x1="0" y1="112.5" x2="500" y2="112.5" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="5,5" />
                    
                    {/* Baseline trajectory path */}
                    <path d="M 0,110 L 100,105 L 200,95 L 300,98 L 400,95 L 500,90" fill="none" stroke="var(--color-danger)" strokeWidth="2" strokeDasharray="4,4" />
                    
                    {/* Intervened trajectory path */}
                    <path d="M 0,110 L 100,100 L 200,80 L 300,60 L 400,45 L 500,30" fill="url(#successGlow)" opacity="0.3"/>
                    <path d="M 0,110 L 100,100 L 200,80 L 300,60 L 400,45 L 500,30" fill="none" stroke="var(--color-success)" strokeWidth="3" />
                    
                    {/* Data points */}
                    <circle cx="0" cy="110" r="4" fill="var(--color-primary)" />
                    <circle cx="100" cy="100" r="4" fill="var(--color-primary)" />
                    <circle cx="200" cy="80" r="4" fill="var(--color-success)" />
                    <circle cx="300" cy="60" r="4" fill="var(--color-success)" />
                    <circle cx="400" cy="45" r="4" fill="var(--color-success)" />
                    <circle cx="500" cy="30" r="4" fill="var(--color-success)" />
                  </svg>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', paddingTop: '8px', borderTop: '1px solid var(--border-color)' }}>
                  <span>Initial Assessment</span>
                  <span>Twin Diagnostic</span>
                  <span>Intervention 1</span>
                  <span>Intervention 2</span>
                  <span>Outcome Target</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '20px', marginTop: '15px', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '12px', height: '12px', background: 'var(--color-danger)', borderRadius: '2px' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>Baseline (No Actions)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '12px', height: '12px', background: 'var(--color-success)', borderRadius: '2px' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>Optimized Closed-Loop Execution</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Risk Gauge */}
            <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', width: '100%', textAlign: 'left' }}>STUDENT RISK INDEX</h3>
              
              <div style={{ position: 'relative', width: '150px', height: '150px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                <svg width="150" height="150" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="75" cy="75" r="60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                  <circle 
                    cx="75" 
                    cy="75" 
                    r="60" 
                    fill="none" 
                    stroke={
                      (store.twin?.risk_score || 0.5) > 0.6 ? 'var(--color-danger)' : 
                      (store.twin?.risk_score || 0.5) > 0.3 ? 'var(--color-warning)' : 
                      'var(--color-success)'
                    } 
                    strokeWidth="12" 
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={(2 * Math.PI * 60) * (1 - (store.twin?.risk_score || 0.5))}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                  />
                </svg>

                <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {Math.round((store.twin?.risk_score || 0.5) * 100)}%
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.05em' }}>RISK</span>
                </div>
              </div>

              <p style={{ marginTop: '20px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {(store.twin?.risk_score || 0.5) > 0.6 
                  ? 'Critical weakness identified in key exam topic areas. Immediate targeted intervention recommended.'
                  : (store.twin?.risk_score || 0.5) > 0.3
                  ? 'Moderate test gaps detected. Completing active revision plans will stabilize performance.'
                  : 'Excellent performance tracking. Twin risk is fully minimized.'
                }
              </p>
            </div>

            {/* Operations Checklist */}
            <div className="glass-panel" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>PENDING INTERVENTIONS</h3>
              
              {store.interventions.filter(i => i.status === 'pending').length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                  No pending interventions. Upload a mock assessment to trigger agent diagnostics.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {store.interventions.filter(i => i.status === 'pending').slice(0, 3).map((item) => (
                    <div key={item.id} className="glass-panel" style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.02)', borderColor: 'rgba(255, 255, 255, 0.05)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span className="badge badge-warning" style={{ fontSize: '0.6rem' }}>{item.type}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Pending execution</span>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.4' }}>
                        {item.description}
                      </p>
                      <button 
                        className="btn btn-success" 
                        style={{ padding: '6px 12px', fontSize: '0.75rem', width: '100%' }}
                        onClick={() => store.approveIntervention(item.id)}
                      >
                        <UserCheck size={14} /> Execute & Log Outcome
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </>
  );
}
