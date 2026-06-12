'use client';

import React, { useState } from 'react';
import { useStore } from '../../store';
import Header from '../../../components/Header';

export default function SimulationsPage() {
  const store = useStore();
  const [selectedScenario, setSelectedScenario] = useState('increase_math_study');
  const [simResult, setSimResult] = useState<number | null>(null);

  const handleSimulate = async () => {
    const imp = await store.simulateScenario(selectedScenario);
    setSimResult(imp);
    store.fetchTwin(); // update twin risk projection
  };

  return (
    <>
      <Header title="Simulate" />
      <div style={{ padding: '40px', overflowY: 'auto' }} className="animate-fade-in">
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '30px' }}>
          
          {/* Configure Simulation */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>COUNTERFACTUAL SCENARIOS</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.4' }}>
              Evaluate the projected impact of different academic intervention scenarios on the student twin's predicted exam score.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>SELECT SIMULATION SCENARIO</label>
              <select value={selectedScenario} onChange={(e) => setSelectedScenario(e.target.value)}>
                <option value="increase_math_study">Increase Target Subject Study Hours (+15 hrs)</option>
                <option value="focused_mock_exams">Intensive Timed Exam Drilling (+20 hrs)</option>
                <option value="concept_review_only">Textbook Concept Review (+10 hrs)</option>
              </select>
            </div>

            <button className="btn btn-primary" onClick={handleSimulate} style={{ width: '100%', marginTop: '10px' }} disabled={store.loading}>
              {store.loading ? 'RUNNING SIMULATOR...' : 'RUN MONTE CARLO PROJECTION'}
            </button>

            {simResult !== null && (
              <div className="glass-panel" style={{ padding: '20px', marginTop: '10px', background: 'rgba(16, 185, 129, 0.05)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>SIMULATION OUTCOME</span>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '4px' }}>
                  <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-success)' }}>+{simResult}%</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Expected Improvement</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: '1.4' }}>
                  Simulation Agent projects a risk reduction of {(simResult * 0.015).toFixed(2)} index units. The intervention shows high confidence for final exam conversions.
                </p>
              </div>
            )}
          </div>

          {/* Prospective Impact Forecast */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', justifyItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px' }}>PROSPECTIVE IMPACT FORECAST</h3>

            {simResult === null ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '12px', minHeight: '250px' }}>
                Select a scenario and click "Run Monte Carlo" to render projection models.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="glass-panel" style={{ padding: '16px', background: 'rgba(255,255,255,0.01)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CURRENT TWIN SCORE</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '4px' }}>{store.twin?.current_score}%</div>
                  </div>
                  <div className="glass-panel" style={{ padding: '16px', background: 'rgba(16,185,129,0.02)', borderColor: 'rgba(16,185,129,0.1)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PROJECTED SIMULATED SCORE</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-success)', marginTop: '4px' }}>
                      {Math.min(100, (store.twin?.current_score || 50) + simResult)}%
                    </div>
                  </div>
                </div>

                <div style={{ width: '100%', height: '180px', position: 'relative', background: 'rgba(3,7,18,0.3)', borderRadius: '12px', padding: '10px' }}>
                  <svg width="100%" height="100%" viewBox="0 0 400 120" preserveAspectRatio="none">
                    <line x1="0" y1="40" x2="400" y2="40" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="3,3" />
                    <line x1="0" y1="80" x2="400" y2="80" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="3,3" />
                    <line x1="0" y1="90" x2="200" y2="90" stroke="var(--color-primary)" strokeWidth="3" />
                    <line x1="200" y1="90" x2="400" y2="95" stroke="var(--color-danger)" strokeWidth="2.5" strokeDasharray="4,4" />
                    <path d={`M 200,90 L 300,${90 - simResult * 1.5} L 400,${90 - simResult * 2.5}`} fill="none" stroke="var(--color-success)" strokeWidth="3" strokeDasharray="2,2" />
                    
                    <circle cx="200" cy="90" r="5" fill="var(--color-primary)" />
                    <circle cx="400" cy={`${90 - simResult * 2.5}`} r="5" fill="var(--color-success)" />
                  </svg>
                  
                  <div style={{ position: 'absolute', top: '15px', right: '15px', display: 'flex', flexDirection: 'column', fontSize: '0.7rem', gap: '4px', background: 'rgba(0,0,0,0.6)', padding: '6px', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '8px', height: '8px', background: 'var(--color-success)', borderRadius: '50%' }} />
                      <span>Simulated Curve</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '8px', height: '8px', background: 'var(--color-danger)', borderRadius: '50%' }} />
                      <span>No Action Curve</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}
