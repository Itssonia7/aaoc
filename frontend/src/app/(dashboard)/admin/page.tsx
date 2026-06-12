'use client';

import React, { useState } from 'react';
import { useStore } from '../../store';
import Header from '../../../components/Header';
import { Eye } from 'lucide-react';

export default function AdminPage() {
  const store = useStore();
  const [selectedRun, setSelectedRun] = useState<any | null>(null);

  return (
    <>
      <Header title="Agent Telemetry Log" />
      <div style={{ padding: '40px', overflowY: 'auto' }} className="animate-fade-in">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>AAOC MULTI-AGENT EXECUTION AUDIT LEDGER</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                Audit trail logging cost, latency, status, input params and output token payloads for all 7 orchestrator agents.
              </p>
            </div>
            <span className="badge badge-secondary">{store.agentRuns.length} executions logged</span>
          </div>

          <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '12px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: 'rgba(255, 255, 255, 0.02)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '16px 20px', color: 'var(--text-muted)' }}>AGENT NAME</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-muted)' }}>STATUS</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-muted)' }}>COST (USD)</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-muted)' }}>LATENCY (MS)</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-muted)' }}>TIMESTAMP</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-muted)' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {store.agentRuns.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No agent runs logged yet. Execute workflows to seed the audit database.
                    </td>
                  </tr>
                ) : (
                  store.agentRuns.map((run) => (
                    <tr key={run.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'var(--transition-smooth)' }} className="table-row-hover">
                      <td style={{ padding: '16px 20px', fontWeight: 700 }}>{run.agent_name} Agent</td>
                      <td style={{ padding: '16px 20px' }}>
                        <span className={`badge ${run.status === 'success' ? 'badge-success' : 'badge-danger'}`}>
                          {run.status}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', color: 'var(--color-secondary)' }}>${run.cost.toFixed(6)}</td>
                      <td style={{ padding: '16px 20px' }}>{run.latency} ms</td>
                      <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>
                        {new Date(run.created_at).toLocaleTimeString()}
                      </td>
                      <td style={{ padding: '16px 20px' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                          onClick={() => setSelectedRun(run)}
                        >
                          <Eye size={12} /> Inspect Payload
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* INSPECT PAYLOAD MODAL */}
      {selectedRun && (
        <div style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(3, 7, 18, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100
        }}>
          <div className="glass-panel animate-slide-up" style={{
            width: '100%',
            maxWidth: '650px',
            maxHeight: '80vh',
            padding: '30px',
            display: 'flex',
            flexDirection: 'column',
            border: '1px solid rgba(99, 102, 241, 0.3)'
          }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '4px' }}>
              INSPECT PAYLOAD: {selectedRun.agent_name} Agent
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '20px' }}>
              Execution ID: {selectedRun.id} | Cost: ${selectedRun.cost.toFixed(6)} | Latency: {selectedRun.latency}ms
            </p>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>INPUT JSON PARAMETERS</span>
                <pre style={{ 
                  background: 'rgba(0,0,0,0.5)', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  border: '1px solid var(--border-color)', 
                  color: 'var(--color-secondary)',
                  fontSize: '0.8rem',
                  overflowX: 'auto',
                  marginTop: '4px'
                }}>
                  {JSON.stringify(selectedRun.input, null, 2)}
                </pre>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>OUTPUT TOKEN RESPONSE</span>
                <pre style={{ 
                  background: 'rgba(0,0,0,0.5)', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  border: '1px solid var(--border-color)', 
                  color: 'var(--color-success)',
                  fontSize: '0.8rem',
                  overflowX: 'auto',
                  marginTop: '4px'
                }}>
                  {JSON.stringify(selectedRun.output, null, 2)}
                </pre>
              </div>

            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedRun(null)}>
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
