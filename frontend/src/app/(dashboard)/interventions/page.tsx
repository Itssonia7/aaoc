'use client';

import React from 'react';
import { useStore } from '../../store';
import Header from '../../../components/Header';
import { UserCheck } from 'lucide-react';

export default function InterventionsPage() {
  const store = useStore();

  return (
    <>
      <Header title="Interventions" />
      <div style={{ padding: '40px', overflowY: 'auto' }} className="animate-fade-in">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>STUDENT ACADEMIC INTERVENTIONS LOG</h3>
            <span className="badge badge-primary">{store.interventions.length} total generated</span>
          </div>

          {store.interventions.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              No interventions found. Upload assessment results to run diagnostic generation agents.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {store.interventions.map((item) => (
                <div 
                  key={item.id} 
                  className={`glass-panel ${item.status === 'completed' ? 'glass-card-glow-success' : 'glass-card-glow-warning'}`}
                  style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '30px' }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
                      <span className={`badge ${
                        item.type === 'study_task' ? 'badge-primary' : 
                        item.type === 'revision_plan' ? 'badge-secondary' : 'badge-warning'
                      }`}>
                        {item.type.replace('_', ' ').toUpperCase()}
                      </span>
                      <span className={`badge ${item.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                        {item.status.toUpperCase()}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Generated on {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>
                      {item.description}
                    </p>
                  </div>

                  {item.status === 'pending' && (
                    <button 
                      className="btn btn-success" 
                      style={{ padding: '10px 20px', minWidth: '150px' }}
                      onClick={() => store.approveIntervention(item.id)}
                    >
                      <UserCheck size={16} /> Execute & Log
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
