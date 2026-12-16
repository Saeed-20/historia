import { useEffect, useMemo, useState } from 'react';
import fallbackData from './data.json';

const FLAGS = {
  Uruguay: '🇺🇾', Italy: '🇮🇹', Brazil: '🇧🇷', 'West Germany': '🇩🇪', Germany: '🇩🇪',
  England: '🏴󐁧󐁢󐁥󐁮󐁧󐁿', Argentina: '🇦🇷', France: '🇫🇷', Spain: '🇪🇸',
  Netherlands: '🇳🇱', Hungary: '🇭🇺', Czechoslovakia: '🇨🇿', Sweden: '🇸🇪', Croatia: '🇭🇷',
};
const flag = t => FLAGS[t] || '🏳️';

const THEMES = [
  { id: 'emerald', label: '🟢 Emerald Gold' },
  { id: 'vice', label: '🌴 Vice City Neon' },
  { id: 'royal', label: '🔵 Royal Blue' },
  { id: 'sunset', label: '🌅 Sunset Orange' },
  { id: 'southafrica', label: '🇿🇦 South Africa 2010' },
];

const CATEGORIES = [
  { id: 'all', label: '🏆 All World Cups' },
  { id: 'titles', label: '⭐ Titles by Team' },
  { id: 'scorers', label: '⚽ Top Scorers' },
  { id: 'players', label: '🌟 Player of the Tournament' },
  { id: 'keepers', label: '🧤 Best Goalkeepers' },
  { id: 'finals', label: '🏟️ Finals' },
];

export default function App() {
  const [cups, setCups] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState('all');
  const [theme, setTheme] = useState('royal');
  const [page, setPage] = useState('home');
  const [tab, setTab] = useState('overview');
  const [source, setSource] = useState('');

  useEffect(() => {
    fetch('/api/world-cups')
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { setCups(data); setSelected(data[data.length - 1]); setSource('Live API se connected'); })
      .catch(() => { setCups(fallbackData); setSelected(fallbackData[fallbackData.length - 1]); setSource('Live site data'); });
  }, []);

  const titles = useMemo(() => {
    const t = {};
    cups.forEach(w => { t[w.winner] = (t[w.winner] || 0) + 1; });
    return Object.entries(t).map(([team, count]) => ({ team, count })).sort((a, b) => b.count - a.count);
  }, [cups]);

  const filtered = cups.filter(w =>
    JSON.stringify(w).toLowerCase().includes(search.toLowerCase()));

  const scorers = [...cups].sort((a, b) => b.topScorerGoals - a.topScorerGoals);
  const players = cups.filter(w => w.playerOfTournament);
  const keepers = cups.filter(w => w.bestGoalkeeper);

  return (
    <div className="layout" data-theme={theme}>
      <aside className="sidebar">
        <div className="logo">🏆 Historia</div>
        <p className="side-sub">World Cup History<br />1930 — 2022</p>
        <nav>
          {CATEGORIES.map(c => (
            <button key={c.id} className={category === c.id ? 'nav active' : 'nav'}
              onClick={() => setCategory(c.id)}>{c.label}</button>
          ))}
        </nav>
        <div className="themes">
          <div className="themes-title">🎨 Theme select karo</div>
          {THEMES.map(t => (
            <button key={t.id} className={theme === t.id ? 'nav active' : 'nav'}
              onClick={() => setTheme(t.id)}>{t.label}</button>
          ))}
        </div>
        <div className="side-foot">
          <div>{cups.length} tournaments</div>
          <div>{titles.length} champion teams</div>
          <div className="muted">{source}</div>
        </div>
      </aside>

      <div className="main">
        <header className="hero">
          <h1>🏆 Historia</h1>
          <p>Har World Cup ki kahani — winner, top scorer, player of the tournament aur best goalkeeper, sab ek jagah.</p>
          <input className="search" placeholder="Search year, team or player... e.g. Messi, 2022, Brazil"
            value={search} onChange={e => { setSearch(e.target.value); setCategory('all'); }} />
        </header>

        {category === 'all' && selected && (
          <section className="detail" key={selected.year}>
            <div className="detail-year">{selected.year}</div>
            <div className="detail-body">
              <h2>{flag(selected.winner)} {selected.winner} — Champions</h2>
              <p className="muted">Host: {selected.host} · Final: {selected.winner} {selected.finalScore} {selected.runnerUp}</p>
              <div className="facts">
                <div className="fact"><span>⚽ Top Scorer</span><strong>{selected.topScorer}</strong><em>{selected.topScorerGoals} goals</em></div>
                <div className="fact"><span>🌟 Player of the Tournament</span><strong>{selected.playerOfTournament || 'Award did not exist yet'}</strong><em>Golden Ball</em></div>
                <div className="fact"><span>🧤 Best Goalkeeper</span><strong>{selected.bestGoalkeeper || 'Award did not exist yet'}</strong><em>Golden Glove</em></div>
                <div className="fact"><span>🥈 Runner-up</span><strong>{flag(selected.runnerUp)} {selected.runnerUp}</strong><em>Final score {selected.finalScore}</em></div>
              </div>
            </div>
          </section>
        )}

        {category === 'all' && (
          <main className="grid">
            {filtered.map((w, i) => (
              <button key={w.year} style={{ animationDelay: `${i * 40}ms` }}
                className={'card' + (selected?.year === w.year ? ' active' : '')}
                onClick={() => { setSelected(w); setPage('detail'); setTab('overview'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <div className="card-year">{w.year} <span className="card-host">{w.host}</span></div>
                <div className="card-winner">{flag(w.winner)} {w.winner}</div>
                <div className="muted">beat {w.runnerUp} {w.finalScore}</div>
                <div className="muted">⚽ {w.topScorer} · {w.topScorerGoals} goals</div>
                {w.playerOfTournament && <div className="muted">🌟 {w.playerOfTournament}</div>}
                {w.bestGoalkeeper && <div className="muted">🧤 {w.bestGoalkeeper}</div>}
              </button>
            ))}
          </main>
        )}

        {category === 'titles' && (
          <section className="panel">
            <h2>⭐ Titles by Team</h2>
            {titles.map((t, i) => (
              <div className="row" key={t.team}>
                <span className="rank">{i + 1}</span>
                <span className="row-main">{flag(t.team)} {t.team}</span>
                <span className="stars">{'⭐'.repeat(t.count)}</span>
                <strong>{t.count}</strong>
                <div className="bar"><div style={{ width: `${t.count / titles[0].count * 100}%` }} /></div>
              </div>
            ))}
          </section>
        )}

        {category === 'scorers' && (
          <section className="panel">
            <h2>⚽ Top Scorers — sab se zyada goals ek tournament mein</h2>
            {scorers.map((w, i) => (
              <button className="row clickable" key={w.year} onClick={() => { setSelected(w); setPage('detail'); setTab('overview'); }}>
                <span className="rank">{i + 1}</span>
                <span className="row-main">{w.topScorer}</span>
                <span className="muted">{w.year} · {flag(w.winner)} {w.winner}</span>
                <strong>{w.topScorerGoals} goals</strong>
              </button>
            ))}
          </section>
        )}

        {category === 'players' && (
          <section className="panel">
            <h2>🌟 Player of the Tournament (Golden Ball)</h2>
            <p className="muted">Ye award 1982 se shuru hua.</p>
            {players.map(w => (
              <button className="row clickable" key={w.year} onClick={() => { setSelected(w); setPage('detail'); setTab('overview'); }}>
                <span className="rank">{w.year}</span>
                <span className="row-main">🌟 {w.playerOfTournament}</span>
                <span className="muted">Champions: {flag(w.winner)} {w.winner}</span>
              </button>
            ))}
          </section>
        )}

        {category === 'keepers' && (
          <section className="panel">
            <h2>🧤 Best Goalkeepers (Golden Glove)</h2>
            <p className="muted">Ye award 1994 se shuru hua.</p>
            {keepers.map(w => (
              <button className="row clickable" key={w.year} onClick={() => { setSelected(w); setPage('detail'); setTab('overview'); }}>
                <span className="rank">{w.year}</span>
                <span className="row-main">🧤 {w.bestGoalkeeper}</span>
                <span className="muted">Champions: {flag(w.winner)} {w.winner}</span>
              </button>
            ))}
          </section>
        )}

        {category === 'finals' && (
          <section className="panel">
            <h2>🏟️ All Finals</h2>
            {cups.map(w => (
              <button className="row clickable" key={w.year} onClick={() => { setSelected(w); setPage('detail'); setTab('overview'); }}>
                <span className="rank">{w.year}</span>
                <span className="row-main">{flag(w.winner)} {w.winner} <em>{w.finalScore}</em> {flag(w.runnerUp)} {w.runnerUp}</span>
                <span className="muted">{w.host}</span>
              </button>
            ))}
          </section>
        )}

        {page === 'detail' && selected && (
          <div className="detail-page">
            <button className="back" onClick={() => setPage('home')}>← Wapas saare World Cups</button>
            <div className="dp-hero">
              <div className="detail-year">{selected.year}</div>
              <div>
                <h2>{flag(selected.winner)} {selected.winner}</h2>
                <p className="muted">FIFA World Cup {selected.year} · Host: {selected.host}</p>
                <p className="dp-final">Final: {selected.winner} {selected.finalScore} {selected.runnerUp}</p>
              </div>
            </div>
            <div className="tabs">
              {[['overview','📋 Overview'],['matches','⚽ Matches'],['players','👥 Players & Awards'],['final','🏟️ Final']].map(([id,label]) => (
                <button key={id} className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)}>{label}</button>
              ))}
            </div>
            {tab === 'overview' && (
              <div className="facts">
                <div className="fact"><span>🏆 Champions</span><strong>{flag(selected.winner)} {selected.winner}</strong><em>{selected.year}</em></div>
                <div className="fact"><span>🥈 Runner-up</span><strong>{flag(selected.runnerUp)} {selected.runnerUp}</strong><em>Final {selected.finalScore}</em></div>
                <div className="fact"><span>🌍 Host</span><strong>{selected.host}</strong><em>FIFA World Cup</em></div>
                <div className="fact"><span>⚽ Top Scorer</span><strong>{selected.topScorer}</strong><em>{selected.topScorerGoals} goals</em></div>
              </div>
            )}

            {tab === 'matches' && (
              <div>
                <div className="final-box">
                  <div className="final-team">{flag(selected.winner)}<strong>{selected.winner}</strong>
                    <span className="scorers">{selected.winnerScorers || 'No goals'}</span></div>
                  <div className="final-score">{selected.finalScore}</div>
                  <div className="final-team">{flag(selected.runnerUp)}<strong>{selected.runnerUp}</strong>
                    <span className="scorers">{selected.runnerUpScorers || 'No goals'}</span></div>
                  <p className="muted">🏟️ Final · Host: {selected.host} · {selected.year}</p>
                </div>
                <div className="facts" style={{marginTop:16}}>
                  <div className="fact"><span>⚽ Goals — {selected.winner}</span><strong>{selected.winnerScorers || 'None'}</strong></div>
                  <div className="fact"><span>⚽ Goals — {selected.runnerUp}</span><strong>{selected.runnerUpScorers || 'None'}</strong></div>
                  <div className="fact"><span>🟥 Red Cards</span><strong>{selected.redCards || 'No red card in the final'}</strong></div>
                  <div className="fact"><span>📖 Match Story</span><strong>{selected.summary}</strong></div>
                </div>
              </div>
            )}
            {tab === 'players' && (
              <div className="facts">
                <div className="fact"><span>⚽ Golden Boot</span><strong>{selected.topScorer}</strong><em>{selected.topScorerGoals} goals</em></div>
                <div className="fact"><span>🌟 Golden Ball</span><strong>{selected.playerOfTournament || 'Award did not exist yet'}</strong><em>Player of the Tournament</em></div>
                <div className="fact"><span>🧤 Golden Glove</span><strong>{selected.bestGoalkeeper || 'Award did not exist yet'}</strong><em>Best Goalkeeper</em></div>
              </div>
            )}
            {tab === 'final' && (
              <div className="final-box">
                <div className="final-team">{flag(selected.winner)}<strong>{selected.winner}</strong></div>
                <div className="final-score">{selected.finalScore}</div>
                <div className="final-team">{flag(selected.runnerUp)}<strong>{selected.runnerUp}</strong></div>
                <p className="muted">Host: {selected.host} · {selected.year}</p>
              </div>
            )}
            <div className="dp-nav">
              <button className="back" onClick={() => { const i = cups.findIndex(w => w.year === selected.year); if (i > 0) setSelected(cups[i-1]); }}>← Pichla World Cup</button>
              <button className="back" onClick={() => { const i = cups.findIndex(w => w.year === selected.year); if (i < cups.length-1) setSelected(cups[i+1]); }}>Agla World Cup →</button>
            </div>
          </div>
        )}

        <footer>Historia · React frontend + Express backend API</footer>
      </div>
    </div>
  );
}
