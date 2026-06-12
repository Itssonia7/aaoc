'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '../app/store';
import { 
  Activity, 
  Brain, 
  Sliders, 
  CheckSquare, 
  Database, 
  ShieldAlert, 
  LogOut 
} from 'lucide-react';

export default function Sidebar() {
  const store = useStore();
  const pathname = usePathname();

  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: <Activity size={18} /> },
    { href: '/twin', label: 'Digital Twin', icon: <Brain size={18} /> },
    { href: '/simulations', label: 'Simulate', icon: <Sliders size={18} /> },
    { href: '/interventions', label: 'Interventions', icon: <CheckSquare size={18} /> },
    { href: '/memory', label: 'Memory Vector', icon: <Database size={18} /> },
    { href: '/admin', label: 'Agent runs log', icon: <ShieldAlert size={18} /> }
  ];

  return (
    <aside className="glass-panel" style={{
      width: 'var(--sidebar-width)',
      borderRadius: '0',
      borderLeft: 'none',
      borderTop: 'none',
      borderBottom: 'none',
      background: 'var(--bg-sidebar)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      top: 0,
      bottom: 0,
      left: 0,
      zIndex: 50,
    }}>
      
      {/* Logo */}
      <div style={{
        padding: '24px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        <div style={{
          display: 'flex',
          padding: '8px',
          borderRadius: '8px',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(6, 182, 212, 0.2))'
        }}>
          <Brain size={22} color="#6366f1" />
        </div>
        <div>
          <h2 style={{ 
            fontSize: '1.1rem', 
            fontWeight: 800, 
            letterSpacing: '-0.02em', 
            background: 'linear-gradient(135deg, #fff, #94a3b8)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent' 
          }}>
            AAOC v1.0
          </h2>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em' }}>
            AGENT OS MVP
          </span>
        </div>
      </div>

      {/* User Info */}
      <div style={{
        padding: '20px 24px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
      }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>DEMO STUDENT PROFILE</span>
        <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          {store.user?.name || 'Alex Mercer'}
        </span>
        <span className="badge badge-primary" style={{ width: 'fit-content', fontSize: '0.65rem' }}>
          {store.twin?.goal_state?.forecast_trend || 'STABLE'} GATE TARGET
        </span>
      </div>

      {/* Menu Navigation */}
      <nav style={{ padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'var(--transition-smooth)',
                fontWeight: 600,
                fontSize: '0.9rem',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                textDecoration: 'none'
              }}
            >
              <span style={{ color: isActive ? 'var(--color-primary)' : 'inherit' }}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div style={{
        padding: '20px 24px',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        <button 
          className="btn btn-secondary" 
          onClick={() => { store.logout(); window.location.href = '/'; }} 
          style={{ width: '100%', fontSize: '0.85rem', padding: '8px' }}
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );
}
