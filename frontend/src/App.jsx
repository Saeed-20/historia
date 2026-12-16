import { useEffect, useState } from 'react';

export default function App() {
  const [cups, setCups] = useState([]);
  const [titles, setTitles] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/world-cups')
      .then(r => r.json())
      .then(data => { setCups(data); setSelected(data[data.length - 1]); })
      .catch(() => setError('Backend se connect nahi ho raha. Pehle backend chalao: cd backend && npm start'));
    fetch('/api/stats/titles').then(r => r.json()).then(setTitles).catch(() => {});
  }, []);

  const filtered = cups.filter(w =>
    JSON.stringify(w).toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page">
      <header className="hero">
        <h1>🏆 Historia</h1>
        <p>Every FIFA World Cup winner, top scorer, player of the tournament and best goalkeeper — 1930 to 2022.</p>
        <input className="search" placeholder="Search year, team or player... e.g. Messi, 2022, Brazil"
          value={search} onChange={e => setSearch(e.target.value)} />
      </header>

      {error && <div className="error">{error}</div>}

      <section className="titles">
        {titles.map(t => (
          <div className="title-chip" key={t.team}>
            <strong>{t.team}</strong><span>{'⭐'.repeat(t.count)} {t.count}</span>
          </div>
        ))}
      </section>

      {selected && (
        <section className="detail">
          <div className="detail-year">{selected.year}</div>
          <div>
            <h2>{selected.winner} 🏆</h2>
            <p className="muted">Host: {selected.host} · Final: {selected.winner} {selected.finalScore} {selected.runnerUp}</p>
            <div className="facts">
              <div><span>⚽ Top Scorer</span><strong>{selected.topScorer} ({selected.topScorerGoals} goals)</strong></div>
              <div><span>🌟 Player of the Tournament</span><strong>{selected.playerOfTournament || 'Award did not exist yet'}</strong></div>
              <div><span>🧤 Best Goalkeeper</span><strong>{selected.bestGoalkeeper || 'Award did not exist yet'}</strong></div>
            </div>
          </div>
        </section>
      )}

      <main className="grid">
        {filtered.map(w => (
          <button key={w.year} className={'card' + (selected?.year === w.year ? ' active' : '')}
            onClick={() => setSelected(w)}>
            <div className="card-year">{w.year}</div>
            <div className="card-winner">{w.winner}</div>
            <div className="muted">beat {w.runnerUp} {w.finalScore}</div>
            <div className="muted">⚽ {w.topScorer} · {w.topScorerGoals}</div>
          </button>
        ))}
      </main>

      <footer>Historia · React frontend + Express backend, connected through a REST API</footer>
    </div>
  );
}
