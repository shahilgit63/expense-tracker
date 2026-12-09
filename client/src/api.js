const BASE = '/api/expenses';
const BUDGETS = '/api/budgets';
const AUTH = '/api/auth';
const TOKEN_KEY = 'expense_token';

// The token proves who you are. We keep it in the browser so you stay logged in after a refresh.
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// App.jsx will set this so an expired login sends the user back to the login screen.
let unauthorizedHandler = () => {};
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

// One helper for every request: sends JSON and the token, reads JSON, turns failures into Errors.
async function request(url, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(url, { ...options, headers });
  } catch {
    throw new Error('Cannot reach the server. Check that it is running.');
  }

  const data = res.status === 204 ? null : await res.json();

  // A rejected token means the login expired or is invalid.
  if (res.status === 401 && token) {
    clearToken();
    unauthorizedHandler();
  }

  if (!res.ok) throw new Error(data?.error || 'Something went wrong.');
  return data;
}

// Build "?category=Food&month=2026-12" from the values that are set.
function query(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value && value !== 'All') search.set(key, value);
  });
  const text = search.toString();
  return text ? `?${text}` : '';
}

// Accounts
export const register = (name, email, password) =>
  request(`${AUTH}/register`, { method: 'POST', body: JSON.stringify({ name, email, password }) });

export const login = (email, password) =>
  request(`${AUTH}/login`, { method: 'POST', body: JSON.stringify({ email, password }) });

export const getMe = () => request(`${AUTH}/me`);

// Expenses. Both reads accept an optional month like "2026-12".
export const getExpenses = (category, month) =>
  request(`${BASE}${query({ category, month })}`);

export const getSummary = (month) => request(`${BASE}/summary${query({ month })}`);

export const createExpense = (expense) =>
  request(BASE, { method: 'POST', body: JSON.stringify(expense) });

export const updateExpense = (id, expense) =>
  request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(expense) });

export const deleteExpense = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });

// Budgets: one monthly limit per category.
export const getBudgets = () => request(BUDGETS);

export const setBudget = (category, limit) =>
  request(`${BUDGETS}/${encodeURIComponent(category)}`, {
    method: 'PUT',
    body: JSON.stringify({ limit }),
  });

export const deleteBudget = (category) =>
  request(`${BUDGETS}/${encodeURIComponent(category)}`, { method: 'DELETE' });