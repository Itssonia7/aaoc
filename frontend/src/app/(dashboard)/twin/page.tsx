'use client';

import React from 'react';
import { useStore } from '../../store';
import Header from '../../../components/Header';
import { Brain, TrendingUp } from 'lucide-react';

export default function TwinPage() {
  const store = useStore();

  return (
    <>
      <Header title="Digital Twin" />
      <div style={{ padding: '40px', overflowY: 'auto' }} className="animate-fade-in">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Twin Header Details */}
          <div className="glass-panel" style={{ padding: '30px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
            <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '20px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>TWIN CURRENT SCORE</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: '4px' }}>
                {store.twin?.current_score || '50.0'}%
              </div>
            </div>
            <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '20px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>PROJECTED EXAM SCORE</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-secondary)', marginTop: '4px' }}>
                {store.twin?.goal_state?.predicted_exam_score || '65.0'}%
              </div>
            </div>
            <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '20px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>EXPECTED PERCENTILE</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-success)', marginTop: '4px' }}>
                {store.twin?.goal_state?.expected_percentile || '72.5'}th
              </div>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>IDENTIFIED WEAKNESSES</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-warning)', marginTop: '4px' }}>
                {store.twin?.weaknesses?.length || 0} Topics
              </div>
            </div>
          </div>

          {/* Weakness Topic Breakdown */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
            
            {/* Weaknesses List */}
            <div className="glass-panel" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px' }}>WEAKNESS DIAGNOSTIC VECTORS</h3>

              {(!store.twin?.weaknesses || store.twin.weaknesses.length === 0) ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                  No diagnostic weaknesses currently stored. Upload a test score to run the diagnostic agent.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {store.twin.weaknesses.map((w: any, idx: number) => (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{w.topic}</span>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span className="badge badge-danger" style={{ fontSize: '0.65rem' }}>SEVERITY: {w.severity}</span>
                          <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>CONFIDENCE: {Math.round(w.confidence * 100)}%</span>
                        </div>
                      </div>
                      
                      <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${w.severity * 100}%`, 
                          height: '100%', 
                          background: `linear-gradient(90deg, var(--color-warning) 0%, var(--color-danger) 100%)`,
                          borderRadius: '4px'
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Agent Twin Notes */}
            <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>TWIN COGNITIVE SUMMARY</h3>
              
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ padding: '8px', background: 'rgba(99, 102, 241, 0.15)', borderRadius: '8px', color: 'var(--color-primary)' }}>
                  <Brain size={20} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '4px' }}>DIAGNOSTIC FEEDBACK</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    Multiple concepts demonstrate critical severity. Knowledge graph nodes indicate prerequisite gaps. Timed quiz revision scheduled.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ padding: '8px', background: 'rgba(6, 182, 212, 0.15)', borderRadius: '8px', color: 'var(--color-secondary)' }}>
                  <TrendingUp size={20} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '4px' }}>PREDICTION TRENDS</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    Prediction trend is currently <strong style={{ color: 'var(--color-warning)' }}>{store.twin?.goal_state?.forecast_trend || 'STABLE'}</strong>. Final exam percentile projects to {store.twin?.goal_state?.expected_percentile || '72.5'}%.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </>
  );
}
