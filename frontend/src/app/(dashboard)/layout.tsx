'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '../store';
import Sidebar from '../../components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = useStore();
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    // If no token exists, redirect to login page
    if (!store.token) {
      router.push('/');
    } else {
      // Initialize store if profile is not loaded
      if (!store.user) {
        store.initialize().then(() => {
          setCheckingAuth(false);
        });
      } else {
        setCheckingAuth(false);
      }
    }
  }, [store.token, store.user]);

  if (checkingAuth) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'var(--bg-base)',
        color: 'var(--text-secondary)',
        fontSize: '1rem',
        fontWeight: 600
      }}>
        INITIALIZING OPERATIONS CENTER...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{
        marginLeft: 'var(--sidebar-width)',
        flex: 1,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {children}
      </div>
    </div>
  );
}
