import { create } from 'zustand';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

interface State {
  token: string | null;
  user: any | null;
  twin: any | null;
  interventions: any[];
  agentRuns: any[];
  loading: boolean;
  activeTab: string;
  error: string | null;
  
  // Actions
  setTab: (tab: string) => void;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  registerUser: (data: any) => Promise<boolean>;
  logout: () => void;
  fetchTwin: () => Promise<void>;
  fetchInterventions: () => Promise<void>;
  fetchAgentRuns: () => Promise<void>;
  uploadAssessment: (title: string, score: number, maxScore: number) => Promise<boolean>;
  approveIntervention: (id: string) => Promise<boolean>;
  simulateScenario: (scenario: string) => Promise<number>;
  clearError: () => void;
}

export const useStore = create<State>((set, get) => ({
  token: typeof window !== 'undefined' ? localStorage.getItem('aaoc_token') : null,
  user: null,
  twin: null,
  interventions: [],
  agentRuns: [],
  loading: false,
  activeTab: 'dashboard',
  error: null,

  setTab: (tab) => set({ activeTab: tab }),

  clearError: () => set({ error: null }),

  initialize: async () => {
    const { token } = get();
    if (!token) return;

    set({ loading: true });
    try {
      const res = await fetch(`${API_BASE}/users/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const user = await res.json();
        set({ user });
        // Fetch twin data, interventions and runs
        await Promise.all([
          get().fetchTwin(),
          get().fetchInterventions(),
          get().fetchAgentRuns()
        ]);
      } else {
        // Token expired or invalid
        get().logout();
      }
    } catch (err: any) {
      console.error("Initialization error:", err);
      set({ error: "Failed to connect to backend api. Please ensure the backend is running." });
    } finally {
      set({ loading: false });
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('aaoc_token', data.token);
        set({ token: data.token });
        
        // Fetch user info
        const userRes = await fetch(`${API_BASE}/users/me`, {
          headers: { Authorization: `Bearer ${data.token}` }
        });
        if (userRes.ok) {
          const user = await userRes.json();
          set({ user });
        }
        
        // Load initial user state
        await Promise.all([
          get().fetchTwin(),
          get().fetchInterventions(),
          get().fetchAgentRuns()
        ]);
        
        set({ loading: false });
        return true;
      } else {
        const data = await res.json();
        set({ error: data.detail || 'Login failed', loading: false });
        return false;
      }
    } catch (err: any) {
      set({ error: 'Failed to connect to backend.', loading: false });
      return false;
    }
  },

  registerUser: async (regData) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regData)
      });
      
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('aaoc_token', data.token);
        set({ token: data.token });
        
        // Fetch user info
        const userRes = await fetch(`${API_BASE}/users/me`, {
          headers: { Authorization: `Bearer ${data.token}` }
        });
        if (userRes.ok) {
          const user = await userRes.json();
          set({ user });
        }
        
        await Promise.all([
          get().fetchTwin(),
          get().fetchInterventions(),
          get().fetchAgentRuns()
        ]);
        
        set({ loading: false });
        return true;
      } else {
        const data = await res.json();
        set({ error: data.detail || 'Registration failed', loading: false });
        return false;
      }
    } catch (err) {
      set({ error: 'Failed to connect to backend.', loading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('aaoc_token');
    set({ token: null, user: null, twin: null, interventions: [], agentRuns: [] });
  },

  fetchTwin: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/twin`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const twin = await res.json();
        set({ twin });
      }
    } catch (err) {
      console.error("Error fetching twin:", err);
    }
  },

  fetchInterventions: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/interventions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const interventions = await res.json();
        set({ interventions });
      }
    } catch (err) {
      console.error("Error fetching interventions:", err);
    }
  },

  fetchAgentRuns: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/agent-runs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const agentRuns = await res.json();
        set({ agentRuns });
      }
    } catch (err) {
      console.error("Error fetching agent runs:", err);
    }
  },

  uploadAssessment: async (title, score, maxScore) => {
    const { token } = get();
    if (!token) return false;
    
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/assessments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, score, max_score: maxScore })
      });
      
      if (res.ok) {
        // Refresh everything to show newly run agents, twin updates, and interventions
        await Promise.all([
          get().fetchTwin(),
          get().fetchInterventions(),
          get().fetchAgentRuns()
        ]);
        set({ loading: false });
        return true;
      } else {
        const data = await res.json();
        set({ error: data.detail || 'Failed to analyze assessment', loading: false });
        return false;
      }
    } catch (err) {
      set({ error: 'Failed to upload assessment.', loading: false });
      return false;
    }
  },

  approveIntervention: async (id) => {
    const { token } = get();
    if (!token) return false;
    
    set({ loading: true });
    try {
      const res = await fetch(`${API_BASE}/interventions/${id}/complete`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        await Promise.all([
          get().fetchTwin(),
          get().fetchInterventions(),
          get().fetchAgentRuns()
        ]);
        set({ loading: false });
        return true;
      } else {
        const data = await res.json();
        set({ error: data.detail || 'Failed to approve intervention', loading: false });
        return false;
      }
    } catch (err) {
      set({ error: 'Failed to process intervention.', loading: false });
      return false;
    }
  },

  simulateScenario: async (scenario) => {
    const { token } = get();
    if (!token) return 0;
    
    set({ loading: true });
    try {
      const res = await fetch(`${API_BASE}/simulate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ scenario })
      });
      
      if (res.ok) {
        const data = await res.json();
        // Refresh runs
        await get().fetchAgentRuns();
        set({ loading: false });
        return data.predicted_improvement;
      } else {
        set({ loading: false });
        return 0;
      }
    } catch (err) {
      set({ loading: false });
      return 0;
    }
  }
}));
