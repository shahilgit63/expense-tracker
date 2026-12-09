import { useState } from 'react';
import { CATEGORIES, formatMoney } from '../constants.js';

export default function Budgets({ budgets, summary, onSave, onRemove }) {
  const [category, setCategory] = useState('Food');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // How much was spent in this category in the month being shown.
  const spentFor = (cat) => summary.find((row) => row.category === cat)?.total || 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const value = Number(limit);
    if (!(value >= 1)) return setError('Enter a limit of at least 1.');

    setSaving(true);
    try {
      await onSave(category, value);
      setLimit('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel" aria-label="Monthly budgets">
      <h2>Monthly budgets</h2>

      {budgets.length === 0 ? (
        <p className="empty">No budgets yet. Set a monthly limit for a category below.</p>
      ) : (
        <ul className="budget-list">
          {budgets.map((b) => {
            const spent = spentFor(b.category);
            const pct = Math.min(100, (spent / b.limit) * 100);
            const status = spent > b.limit ? 'over' : pct >= 80 ? 'warn' : 'ok';

            return (
              <li key={b.category}>
                <div className="budget-head">
                  <strong>{b.category}</strong>
                  <span className={`budget-status ${status}`}>
                    {status === 'over'
                      ? `Over by ${formatMoney(spent - b.limit)}`
                      : status === 'warn'
                        ? 'Almost at limit'
                        : `${formatMoney(b.limit - spent)} left`}
                  </span>
                </div>
                <span className="bar-track">
                  <span className={`bar-fill ${status}`} style={{ width: `${pct}%` }} />
                </span>
                <div className="budget-foot">
                  <span className="muted">
                    {formatMoney(spent)} of {formatMoney(b.limit)}
                  </span>
                  <button type="button" className="link" onClick={() => onRemove(b.category)}>
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <form className="budget-form" onSubmit={handleSubmit} noValidate>
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          aria-label="Monthly limit in rupees"
          type="number"
          inputMode="decimal"
          min="1"
          step="1"
          placeholder="Monthly limit (₹)"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
        />
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving…' : 'Set budget'}
        </button>
      </form>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}