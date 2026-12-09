import { useEffect, useState } from 'react';
import { CATEGORIES } from '../constants.js';

const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = () => ({ title: '', amount: '', category: 'Food', date: today() });

export default function ExpenseForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // When an expense is chosen for editing, fill the form with its values.
  useEffect(() => {
    setError('');
    if (editing) {
      setForm({
        title: editing.title,
        amount: String(editing.amount),
        category: editing.category,
        date: editing.date.slice(0, 10),
      });
    } else {
      setForm(emptyForm());
    }
  }, [editing]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const title = form.title.trim();
    const amount = Number(form.amount);
    if (!title) return setError('Enter what you spent on.');
    if (!(amount > 0)) return setError('Enter an amount greater than 0.');

    setSaving(true);
    try {
      await onSave({ ...form, title, amount });
      if (!editing) setForm(emptyForm());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label>
        Spent on
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          maxLength={80}
          placeholder="Lunch, bus pass, notebook"
        />
      </label>

      <label>
        Amount (₹)
        <input
          name="amount"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={form.amount}
          onChange={handleChange}
          placeholder="0.00"
        />
      </label>

      <label>
        Category
        <select name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label>
        Date
        <input name="date" type="date" value={form.date} onChange={handleChange} />
      </label>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Add expense'}
        </button>
        {editing && (
          <button type="button" className="ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}