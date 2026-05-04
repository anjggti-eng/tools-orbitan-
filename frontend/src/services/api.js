const API_BASE = '/api';

export const api = {
  async getStats() {
    const res = await fetch(`${API_BASE}/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
  },

  async getAgents() {
    const res = await fetch(`${API_BASE}/agents`);
    if (!res.ok) throw new Error('Failed to fetch agents');
    return res.json();
  },

  async getAds() {
    const res = await fetch(`${API_BASE}/ads`);
    if (!res.ok) throw new Error('Failed to fetch ads');
    return res.json();
  },

  async getTasks() {
    const res = await fetch(`${API_BASE}/tasks`);
    if (!res.ok) throw new Error('Failed to fetch tasks');
    return res.json();
  },

  async getCompetitors() {
    const res = await fetch(`${API_BASE}/competitors`);
    if (!res.ok) throw new Error('Failed to fetch competitors');
    return res.json();
  },

  async createTask(agentType, input) {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentType, input }),
    });
    if (!res.ok) throw new Error('Failed to create task');
    return res.json();
  },
};

// WebSocket connection
let socket = null;
const listeners = [];

function connect() {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  socket = new WebSocket(`${protocol}//${window.location.host}/ws`);

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      listeners.forEach(fn => fn(data));
    } catch (e) {}
  };

  socket.onclose = () => {
    setTimeout(connect, 3000);
  };
}

connect();

export const ws = {
  onMessage(fn) {
    listeners.push(fn);
  },
};
