'use client';

import React, { useState } from 'react';
import { useStore } from '../../store';
import Header from '../../../components/Header';
import { Search, Plus } from 'lucide-react';

export default function MemoryPage() {
  const store = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [newMemoryType, setNewMemoryType] = useState('episodic');
  const [newMemoryContent, setNewMemoryContent] = useState('');

  const handleSearchMemory = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const token = store.token;
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/v1/memories?query=${encodeURIComponent(searchQuery)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemoryContent.trim()) return;
    const token = store.token;
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/v1/memories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          memory_type: newMemoryType,
          content: newMemoryContent,
          importance: 0.7
        })
      });
      if (res.ok) {
        setNewMemoryContent('');
        alert("Memory successfully embedded and indexed!");
        handleSearchMemory();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <Header title="Memory Vector Database" />
      <div style={{ padding: '40px', overflowY: 'auto' }} className="animate-fade-in">
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '30px' }}>
          
          {/* Insert Memory Form */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>ADD SEMANTIC/STRATEGIC MEMORY</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Directly input semantic concepts, strategic plans, or episodic learning vectors to index them in the student memory warehouse.
            </p>

            <form onSubmit={handleAddMemory} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>MEMORY TYPE</label>
                <select value={newMemoryType} onChange={(e) => setNewMemoryType(e.target.value)}>
                  <option value="semantic">Semantic (Knowledge state / Facts)</option>
                  <option value="strategic">Strategic (Goals / Rules)</option>
                  <option value="episodic">Episodic (Exams / Experiences)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>MEMORY CONTENT</label>
                <textarea 
                  value={newMemoryContent} 
                  onChange={(e) => setNewMemoryContent(e.target.value)} 
                  placeholder="e.g. Eigenvalues are computed using the characteristic equation det(A - lambda*I) = 0. Timed quizzes yield 1.4x higher exam score conversion."
                  rows={4}
                  required
                />
              </div>

              <button className="btn btn-primary" type="submit">
                <Plus size={16} /> Vector-Embed & Store Memory
              </button>
            </form>
          </div>

          {/* Vector Query Simulator */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>VECTOR SEARCH EXPLORER</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Simulate cosine similarity vector retrievals from the Supabase pgvector ledger. Enter natural language queries.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for: e.g. Eigenvalues linear algebra or study strategy..."
                  style={{ paddingLeft: '36px' }}
                />
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
              </div>
              <button className="btn btn-secondary" onClick={handleSearchMemory}>
                Query Vector
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, maxHeight: '350px', overflowY: 'auto' }}>
              {searchResults.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '8px' }}>
                  Submit a search query to inspect the top-matching cosine similarity vectors.
                </div>
              ) : (
                searchResults.map((m: any) => (
                  <div key={m.id} className="glass-panel" style={{ padding: '14px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span className="badge badge-primary" style={{ fontSize: '0.6rem' }}>{m.memory_type}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--color-success)', fontWeight: 700 }}>
                        SIMILARITY: {m.similarity_score}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                      {m.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
