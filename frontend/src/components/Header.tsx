'use client';

import React, { useState } from 'react';
import { useStore } from '../app/store';
import { UploadCloud, RefreshCw, X, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const store = useStore();
  const router = useRouter();
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // Manual form state
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [assessmentScore, setAssessmentScore] = useState(70);
  const [assessmentMax, setAssessmentMax] = useState(100);

  // File Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadMode, setUploadMode] = useState<'manual' | 'file'>('manual');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await store.uploadAssessment(assessmentTitle, assessmentScore, assessmentMax);
    if (success) {
      setShowUploadModal(false);
      setAssessmentTitle('');
      setAssessmentScore(70);
      setAssessmentMax(100);
      router.push('/twin'); // Redirect to see Twin results
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUploadError(null);
    }
  };

  const handleFileUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setUploadError(null);
    
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/assessments/upload-file', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${store.token}`
        },
        body: formData
      });

      if (res.ok) {
        // Refresh all states
        await Promise.all([
          store.fetchTwin(),
          store.fetchInterventions(),
          store.fetchAgentRuns()
        ]);
        setUploading(false);
        setShowUploadModal(false);
        setSelectedFile(null);
        router.push('/twin');
      } else {
        const errData = await res.json();
        setUploadError(errData.detail || 'Failed to upload and parse file.');
        setUploading(false);
      }
    } catch (err) {
      setUploadError('Network error connecting to parser server.');
      setUploading(false);
    }
  };

  const handleRefresh = async () => {
    await Promise.all([
      store.fetchTwin(),
      store.fetchInterventions(),
      store.fetchAgentRuns()
    ]);
  };

  return (
    <>
      <header style={{
        padding: '16px 40px',
        background: 'rgba(3, 7, 18, 0.4)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backdropFilter: 'var(--glass-blur)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
            {title.toUpperCase()}
          </h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            SYSTEM LATENCY: <span style={{ color: 'var(--color-success)' }}>42ms</span> | LLM BACKUP FALLBACK ACTIVE
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button 
            className="btn btn-primary"
            onClick={() => setShowUploadModal(true)}
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <UploadCloud size={16} /> Upload Test Score
          </button>
          <button
            onClick={handleRefresh}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '8px',
              cursor: 'pointer',
              color: 'var(--text-secondary)'
            }}
            title="Refresh active states"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </header>

      {/* UPLOAD MODAL */}
      {showUploadModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(3, 7, 18, 0.8)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100
        }}>
          <div className="glass-panel animate-slide-up" style={{
            width: '100%',
            maxWidth: '500px',
            padding: '30px',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            position: 'relative'
          }}>
            <button 
              onClick={() => setShowUploadModal(false)}
              style={{
                position: 'absolute',
                right: '20px',
                top: '20px',
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px' }}>UPLOAD NEW ASSESSMENT</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
              Accepts PDF transcripts, CSV data, TXT notes, or Manual scores to execute the orchestrator.
            </p>

            {/* Toggle Modes */}
            <div style={{
              display: 'flex',
              background: 'rgba(0,0,0,0.2)',
              borderRadius: '8px',
              padding: '4px',
              marginBottom: '20px'
            }}>
              <button
                onClick={() => setUploadMode('manual')}
                style={{
                  flex: 1,
                  padding: '8px',
                  background: uploadMode === 'manual' ? 'var(--color-primary)' : 'none',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                Manual Entry
              </button>
              <button
                onClick={() => setUploadMode('file')}
                style={{
                  flex: 1,
                  padding: '8px',
                  background: uploadMode === 'file' ? 'var(--color-primary)' : 'none',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                File Upload (PDF/CSV/TXT)
              </button>
            </div>

            {uploadError && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                padding: '10px',
                color: '#f87171',
                fontSize: '0.8rem',
                marginBottom: '15px'
              }}>
                {uploadError}
              </div>
            )}

            {uploadMode === 'manual' ? (
              <form onSubmit={handleManualSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>ASSESSMENT TITLE</label>
                  <input 
                    type="text" 
                    value={assessmentTitle}
                    onChange={(e) => setAssessmentTitle(e.target.value)}
                    placeholder="e.g. GATE Computer Science - Linear Algebra Quiz" 
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>OBTAINED SCORE</label>
                    <input 
                      type="number" 
                      value={assessmentScore}
                      onChange={(e) => setAssessmentScore(parseFloat(e.target.value))}
                      min={0}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>MAXIMUM SCORE</label>
                    <input 
                      type="number" 
                      value={assessmentMax}
                      onChange={(e) => setAssessmentMax(parseFloat(e.target.value))}
                      min={1}
                      required
                    />
                  </div>
                </div>

                <button className="btn btn-primary" type="submit" disabled={store.loading} style={{ marginTop: '10px' }}>
                  {store.loading ? 'ANALYZING & GENERATING INTERVENTIONS...' : 'Analyze Assessment'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleFileUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{
                  border: '2px dashed var(--border-color)',
                  borderRadius: '12px',
                  padding: '30px 20px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                  background: selectedFile ? 'rgba(99, 102, 241, 0.05)' : 'none'
                }}>
                  <input 
                    type="file" 
                    accept=".pdf,.csv,.txt" 
                    onChange={handleFileChange}
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: 0,
                      right: 0,
                      opacity: 0,
                      cursor: 'pointer'
                    }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                    <FileText size={40} color={selectedFile ? 'var(--color-primary)' : 'var(--text-muted)'} />
                    {selectedFile ? (
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{selectedFile.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {(selectedFile.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Click or Drag PDF/CSV/TXT transcript here</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Supports standard grade sheets</div>
                      </div>
                    )}
                  </div>
                </div>


                <button 
                  className="btn btn-primary" 
                  type="submit" 
                  disabled={!selectedFile || uploading} 
                  style={{ marginTop: '10px' }}
                >
                  {uploading ? 'PARSING FILE & EXECUTING PIPELINE...' : 'Upload & Execute Agents'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
