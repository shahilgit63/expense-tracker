import { useCallback, useEffect, useState } from 'react';
import {
  clearToken,
  createExpense,
  deleteBudget,
  deleteExpense,
  getBudgets,
  getExpenses,
  getMe,
  getSummary,
  getToken,
  login,
  register,
  saveToken,
  setBudget,
  setUnauthorizedHandler,
  updateExpense,
} from './api.js';
import { CATEGORIES } from './constants.js';
import AuthForm from './components/AuthForm.jsx';
import Budgets from './components/Budgets.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Summary from './components/Summary.jsx';
import { downloadCsv, expensesToCsv } from './csv.js';

// Month helpers. A month is written like "2026-12".
const formatMonth = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

const currentMonth = () => formatMonth(new Date());

function shiftMonth(month, delta) {
  const [year, m] = month.split('-').map(Number);
  return formatMonth(new Date(year, m - 1 + delta, 1));
}

function monthLabel(month) {
  const [year, m] = month.split('-').map(Number);
  return new Date(year, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [month, setMonth] = useState(currentMonth());
  const [filter, setFilter] = useState('All');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Forget everything about the current user.
  const resetSession = useCallback(() => {
    setUser(null);
    setExpenses([]);
    setSummary([]);
    setBudgets([]);
    setEditing(null);
    setFilter('All');
    setMonth(currentMonth());
    setLoading(true);
  }, []);

  // If the server says the login is no longer valid, go back to the login screen.
  useEffect(() => {
    setUnauthorizedHandler(resetSession);
  }, [resetSession]);

  // When the page opens, check whether a saved token is still valid.
  useEffect(() => {
    if (!getToken()) {
      setChecking(false);
      return;
    }
    getMe()
      .then((data) => setUser(data.user))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  // Load the list and the category totals for the chosen month and filter.
  const load = useCallback(async () => {
    try {
      setError('');
      const [list, totals] = await Promise.all([getExpenses(filter, month), getSummary(month)]);
      setExpenses(list);
      setSummary(totals);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, month]);

  const loadBudgets = useCallback(async () => {
    try {
      setBudgets(await getBudgets());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  // Only load data once someone is logged in.
  useEffect(() => {
    if (user) load();
  }, [user, load]);

  useEffect(() => {
    if (user) loadBudgets();
  }, [user, loadBudgets]);

  // Called by AuthForm. Throws on failure so the form can show the message.
  async function handleAuth(mode, form) {
    const data =
      mode === 'register'
        ? await register(form.name, form.email, form.password)
        : await login(form.email, form.password);
    saveToken(data.token);
    setError('');
    setUser(data.user);
  }

  function handleLogout() {
    clearToken();
    setError('');
    resetSession();
  }

  // Called by the expense form. Throws on failure so the form can show the message.
  async function handleSave(data) {
    if (editing) {
      await updateExpense(editing._id, data);
      setEditing(null);
    } else {
      await createExpense(data);
    }
    await load();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await deleteExpense(id);
      if (editing && editing._id === id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  // Called by the Budgets panel. Throws on failure so the panel can show the message.
  async function handleSaveBudget(category, limit) {
    await setBudget(category, limit);
    await loadBudgets();
  }

  async function handleRemoveBudget(category) {
    try {
      await deleteBudget(category);
      await loadBudgets();
    } catch (err) {
      setError(err.message);
    }
  }
    // Download every expense (all months) as a CSV file.
  async function handleExport() {
    try {
      const all = await getExpenses();
      downloadCsv(`expenses-${new Date().toISOString().slice(0, 10)}.csv`, expensesToCsv(all));
    } catch (err) {
      setError(err.message);
    }
  }

  if (checking) {
    return (
      <div className="app">
        <p className="empty">Loading…</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="top">
        <div>
          <h1>Expense tracker</h1>
          <p>Log what you spend and see where it goes.</p>
        </div>
        {user && (
          <div className="user-box">
            <span className="muted">Hi, {user.name}</span>
            <button type="button" className="ghost small" onClick={handleExport}>
              Export CSV
            </button>
            <button type="button" className="ghost small" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </header>

      {error && (
        <p className="banner" role="alert">
          {error}
        </p>
      )}

      {!user ? (
        <AuthForm onAuth={handleAuth} />
      ) : (
        <main className="layout">
          <aside className="panel form-panel">
            <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
            <ExpenseForm editing={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
          </aside>

          <section className="content">
            <div className="month-bar">
              <button
                type="button"
                className="ghost small"
                onClick={() => setMonth(shiftMonth(month, -1))}
                aria-label="Previous month"
              >
                ← Previous
              </button>
              <strong className="month-name">{monthLabel(month)}</strong>
              <button
                type="button"
                className="ghost small"
                onClick={() => setMonth(shiftMonth(month, 1))}
                aria-label="Next month"
              >
                Next →
              </button>
              {month !== currentMonth() && (
                <button type="button" className="link" onClick={() => setMonth(currentMonth())}>
                  This month
                </button>
              )}
            </div>

            <Summary summary={summary} />

            <Budgets
              budgets={budgets}
              summary={summary}
              onSave={handleSaveBudget}
              onRemove={handleRemoveBudget}
            />

            <div className="panel">
              <div className="list-head">
                <h2>Expenses</h2>
                <label className="filter">
                  Show
                  <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="All">All categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {loading ? (
                <p className="empty">Loading expenses…</p>
              ) : (
                <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={handleDelete} />
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}