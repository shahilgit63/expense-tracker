import { formatDate, formatMoney } from '../constants.js';

export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (expenses.length === 0) {
    return <p className="empty">No expenses yet. Add your first one using the form.</p>;
  }

  return (
    <ul className="expense-list">
      {expenses.map((expense) => (
        <li key={expense._id} className="expense">
          <div className="expense-main">
            <strong>{expense.title}</strong>
            <span className="muted">
              {expense.category} · {formatDate(expense.date)}
            </span>
          </div>
          <span className="expense-amount">{formatMoney(expense.amount)}</span>
          <div className="expense-actions">
            <button type="button" className="ghost small" onClick={() => onEdit(expense)}>
              Edit
            </button>
            <button type="button" className="danger small" onClick={() => onDelete(expense._id)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}