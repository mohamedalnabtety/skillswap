import { useEffect, useState } from 'react';
import { api } from '../api.js';

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function BarList({ title, rows, note }) {
  const max = rows.reduce((highest, row) => Math.max(highest, row.members), 1);

  return (
    <section className="strip">
      <h2>{title}</h2>
      <p className="muted small">{note}</p>

      <ul className="bars">
        {rows.length === 0 && <li className="muted small">Nothing recorded yet.</li>}
        {rows.map((row) => (
          <li key={row.name}>
            <span className="bar-label">{row.name}</span>
            <span className="bar-track">
              <span className="bar-fill" style={{ width: `${(row.members / max) * 100}%` }} />
            </span>
            <span className="muted small">{row.members}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .stats()
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <main className="narrow"><p className="error">{error}</p></main>;
  if (!stats) return <main className="narrow"><p className="muted">Counting…</p></main>;

  return (
    <main>
      <h1>What this place is short of</h1>
      <p className="muted">
        {plural(stats.totals.members, 'member')}, {plural(stats.totals.listings, 'skill')} listed,{' '}
        {plural(stats.totals.messages, 'message')} sent so far.
      </p>

      <BarList
        title="Most wanted"
        rows={stats.mostWanted}
        note="Skills the most people have asked to learn."
      />
      <BarList
        title="Most offered"
        rows={stats.mostOffered}
        note="Skills the most people are willing to teach."
      />
    </main>
  );
}
