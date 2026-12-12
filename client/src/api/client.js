async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is it running?');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Session expired: let AuthContext return the user to the login screen.
    if (res.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('km:unauthorized'));
    throw Object.assign(new Error(data.message || `Request failed (${res.status})`), { status: res.status });
  }
  return data;
}

export const api = {
  me: () => request('/auth/me'),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  updateProfile: (body) => request('/auth/profile', { method: 'PATCH', body }),

  expenses: (month) => request(`/expenses?month=${month}`),
  summary: (period, today) => request(`/expenses/summary?period=${period}&today=${today}`),
  saveExpense: (body, id) => request(id ? `/expenses/${id}` : '/expenses', { method: id ? 'PUT' : 'POST', body }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),

  saveBudget: (body) => request('/budgets', { method: 'PUT', body }),

  goals: () => request('/goals'),
  createGoal: (body) => request('/goals', { method: 'POST', body }),
  deleteGoal: (id) => request(`/goals/${id}`, { method: 'DELETE' }),
  contribute: (id, body) => request(`/goals/${id}/contributions`, { method: 'POST', body }),

  insights: (today) => request('/ai/insights', { method: 'POST', body: { today } }),
  parseReceipt: (text) => request('/ai/parse-receipt', { method: 'POST', body: { text } }),
};
