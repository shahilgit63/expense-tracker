import { formatMoney } from '../constants.js';

export default function Summary({ summary }) {
  const total = summary.reduce((sum, row) => sum + row.total, 0);
  const max = Math.max(...summary.map((row) => row.total), 1);

  return (
    <section className="panel summary" aria-label="Spending summary">
      <p className="total-label">Spent this month</p>
      <p className="total">{formatMoney(total)}</p>

      {summary.length === 0 ? (
        <p className="empty">Your category breakdown will appear here.</p>
      ) : (
        <ul className="bars">
          {summary.map((row) => (
            <li key={row.category}>
              <span className="bar-name">{row.category}</span>
              <span className="bar-track">
                <span className="bar-fill" style={{ width: `${(row.total / max) * 100}%` }} />
              </span>
              <span className="bar-value">{formatMoney(row.total)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}