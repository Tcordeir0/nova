const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_KEY = 'ia_jwt_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function req<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export interface ApiUser {
  id: string;
  email: string;
  name?: string;
}

export interface ApiConversation {
  id: string;
  title: string;
  updated_at: string;
  folder_id: string | null;
}

export interface ApiMessage {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

export interface ApiFolder {
  id: string;
  name: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  currency: string;
  category: string;
  due_day: number | null;
  billing_cycle: string;
  next_due: string | null;
  is_active: boolean;
  notes: string | null;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  paid_at: string;
  created_at: string;
}

export interface MonthlyReport {
  month: string;
  total_subscriptions: number;
  total_expenses: number;
  total: number;
  by_category: { category: string; total: number }[];
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      req<{ token: string; user: ApiUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    me: () => req<ApiUser>('/auth/me'),
  },

  conversations: {
    list: () => req<ApiConversation[]>('/conversations'),
    create: (title: string) =>
      req<ApiConversation>('/conversations', {
        method: 'POST',
        body: JSON.stringify({ title }),
      }),
    delete: (id: string) =>
      req<{ ok: boolean }>(`/conversations/${id}`, { method: 'DELETE' }),
    update: (id: string, data: { title?: string; folder_id?: string | null }) =>
      req<ApiConversation>(`/conversations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
  },

  messages: {
    list: (convId: string) =>
      req<ApiMessage[]>(`/conversations/${convId}/messages`),
    create: (convId: string, role: string, content: string) =>
      req<ApiMessage>(`/conversations/${convId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ role, content }),
      }),
  },

  folders: {
    list: () => req<ApiFolder[]>('/folders'),
    create: (name: string) =>
      req<ApiFolder>('/folders', {
        method: 'POST',
        body: JSON.stringify({ name }),
      }),
    delete: (id: string) =>
      req<{ ok: boolean }>(`/folders/${id}`, { method: 'DELETE' }),
  },

  settings: {
    get: () => req<Record<string, string>>('/settings'),
    set: (key: string, value: string) =>
      req<{ ok: boolean }>('/settings', {
        method: 'POST',
        body: JSON.stringify({ key, value }),
      }),
  },

  finance: {
    subscriptions: {
      list: () => req<Subscription[]>('/finance/subscriptions'),
      create: (data: Omit<Subscription, 'id' | 'user_id' | 'created_at'>) =>
        req<Subscription>('/finance/subscriptions', { method: 'POST', body: JSON.stringify(data) }),
      update: (id: string, data: Partial<Omit<Subscription, 'id' | 'user_id' | 'created_at'>>) =>
        req<Subscription>(`/finance/subscriptions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
      delete: (id: string) =>
        req<{ ok: boolean }>(`/finance/subscriptions/${id}`, { method: 'DELETE' }),
    },
    expenses: {
      list: (month?: string) =>
        req<Expense[]>(`/finance/expenses${month ? `?month=${month}` : ''}`),
      create: (data: Omit<Expense, 'id' | 'user_id' | 'created_at'>) =>
        req<Expense>('/finance/expenses', { method: 'POST', body: JSON.stringify(data) }),
      delete: (id: string) =>
        req<{ ok: boolean }>(`/finance/expenses/${id}`, { method: 'DELETE' }),
    },
    report: {
      monthly: (month?: string) =>
        req<MonthlyReport>(`/finance/report/monthly${month ? `?month=${month}` : ''}`),
    },
  },

  voice: {
    transcribe: async (blob: Blob): Promise<string> => {
      const token = getToken();
      const formData = new FormData();
      formData.append('audio', blob, 'audio.webm');
      const res = await fetch(`${API_URL}/transcribe`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error('Transcrição falhou');
      const data = await res.json();
      return data.text || '';
    },
  },
};
