import { useEffect, useMemo, useState } from 'react';
import fallbackData from './data.json';
import allPlayers from './allPlayers.json';
import matchesData from './matches.json';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import BlurText from './components/BlurText.jsx';
import RotatingText from './components/RotatingText.jsx';
import CountUp from './components/CountUp.jsx';
import ScrollVelocity from './components/ScrollVelocity.jsx';
import SpotlightCard from './components/SpotlightCard.jsx';
import TrueFocus from './components/TrueFocus.jsx';
import GradientText from './components/GradientText.jsx';
import AnimatedContent from './components/AnimatedContent.jsx';

// Scoreline: clean static score, winner shown in bold. No shuffle effects.
const ScoreLine = ({ m }) => {
  const score = m.et ? `${m.et[0]}–${m.et[1]}` : m.ft ? `${m.ft[0]}–${m.ft[1]}` : 'vs';
  const final = m.et || m.ft;
  const winner = final ? (final[0] > final[1] ? 1 : final[1] > final[0] ? 2 : 0) : 0;
  const team = (name, side) => <span className={winner === side ? 'winner-name' : ''}>{name}</span>;
  return (<>
    <Flag team={m.team1} /> {team(m.team1, 1)}{' '}
    <strong className="scoreline">{score}</strong>{' '}
    <Flag team={m.team2} /> {team(m.team2, 2)}
  </>);
};
const Reveal = ({ children, delay = 0, className = '' }) => (
  <AnimatedContent distance={36} duration={0.7} delay={delay} threshold={0.05} className={className}>{children}</AnimatedContent>
);

const FLAG_CODES = { Uruguay:'uy', Italy:'it', Brazil:'br', 'West Germany':'de', Germany:'de',
  England:'gb-eng', Argentina:'ar', France:'fr', Spain:'es', Netherlands:'nl', Hungary:'hu',
  Czechoslovakia:'cz', Sweden:'se', Croatia:'hr', Portugal:'pt', Belgium:'be', Mexico:'mx',
  'United States':'us', Japan:'jp', 'South Korea':'kr', Australia:'au', Nigeria:'ng', Cameroon:'cm',
  Ghana:'gh', Senegal:'sn', Morocco:'ma', Poland:'pl', Denmark:'dk', Switzerland:'ch', Austria:'at',
  Serbia:'rs', Ukraine:'ua', Russia:'ru', Turkey:'tr', Greece:'gr', Ireland:'ie', Wales:'gb-wls',
  Scotland:'gb-sct', Canada:'ca', Colombia:'co', Chile:'cl', Peru:'pe', Paraguay:'py', Ecuador:'ec',
  Iran:'ir', 'Saudi Arabia':'sa', Qatar:'qa', Egypt:'eg', Tunisia:'tn', Algeria:'dz', 'South Africa':'za' };
const Flag = ({ team }) => FLAG_CODES[team]
  ? <img className="flag-img" src={`${import.meta.env.BASE_URL}images/flags/${FLAG_CODES[team]}.png`} alt={`${team} flag`} loading="lazy" />
  : null;
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const goalMinuteValue = minute => {
  const [base, extra] = String(minute).split('+').map(Number);
  return (base || 0) + (extra || 0) / 100;
};
// goals1/goals2 hold goals credited to each team (so an own goal sits on the
// benefiting team's side); the scorer's own team is the other one.
const sortedGoals = m => [
  ...(m.goals1 || []).map(g => ({ ...g, side: 1, team: g.owngoal ? m.team2 : m.team1 })),
  ...(m.goals2 || []).map(g => ({ ...g, side: 2, team: g.owngoal ? m.team1 : m.team2 })),
].sort((a, b) => goalMinuteValue(a.minute) - goalMinuteValue(b.minute));
const halfTimeScore = m => [1, 2].map(side =>
  (m[`goals${side}`] || []).filter(g => goalMinuteValue(g.minute) < 46).length);
const ageNow = birthDate => {
  if (!birthDate) return null;
  const b = new Date(birthDate), now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  if (now < new Date(now.getFullYear(), b.getMonth(), b.getDate())) age--;
  return age;
};


const IMG = (n) => `${import.meta.env.BASE_URL}images/${n}.jpg`;

// Hero champions carousel: every edition's champion photo, shuffled order.
const HeroChampions = ({ cups, go }) => {
  const reduce = useReducedMotion();
  const [order] = useState(() => {
    const years = fallbackData.map(w => w.year);
    for (let i = years.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [years[i], years[j]] = [years[j], years[i]];
    }
    return years;
  });
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (reduce || paused) return;
    const t = setInterval(() => setIdx(i => (i + 1) % order.length), 5000);
    return () => clearInterval(t);
  }, [reduce, paused, order.length]);
  const year = order[idx];
  const nextYear = order[(idx + 1) % order.length];
  const cup = cups.find(w => w.year === year) || fallbackData.find(w => w.year === year);
  if (!cup) return null;
  return (
    <div className="hero-photo hero-carousel"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)} onTouchEnd={() => setPaused(false)}>
      <AnimatePresence mode="sync">
        <motion.img key={year} src={IMG(`champions/${year}`)}
          alt={`${cup.winner}, champions of ${cup.host} ${year}`}
          initial={reduce ? false : { opacity: 0, scale: 1.07 }}
          animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.01 }}
          transition={reduce ? { duration: 0 } : {
            opacity: { duration: 0.9, ease: [0.4, 0, 0.2, 1] },
            scale: { duration: 5.9, ease: 'linear' },
          }} />
      </AnimatePresence>
      <img src={IMG(`champions/${nextYear}`)} alt="" aria-hidden="true" className="hero-preload" loading="lazy" />
      <motion.button key={`cap-${year}`} type="button" className="hero-caption hero-caption-btn"
        initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.25, ease: 'easeOut' }}
        onClick={() => go(`/world-cup/${year}`)}>
        {cup.winner}, champions of {cup.host} {year} — one of 22 World Cup stories inside
      </motion.button>
      <motion.span key={`yr-${year}`} className="hero-year" aria-hidden="true"
        initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.25 }}>{year}</motion.span>
    </div>
  );
};
const CARD_IMGS = ['trophy','maracana','fans','wembley','azteca','ball','lusail','stadium'];
const imgForYear = (y) => `years/${y}`;
const CATEGORIES = [
  { id: 'all', label: 'All World Cups' },
  { id: 'titles', label: 'Titles by Team' },
  { id: 'scorers', label: 'Top Scorers' },
  { id: 'players', label: 'Player of the Tournament' },
  { id: 'keepers', label: 'Best Goalkeepers' },
  { id: 'finals', label: 'Finals' },
];

export default function App() {
  const [cups, setCups] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState('all');
  const [theme, setTheme] = useState('royal');
  const [wordIdx, setWordIdx] = useState(0);
  const ROTATING = ['legends', 'champions', 'goals', 'stories'];
  useEffect(() => { const t = setInterval(() => setWordIdx(i => (i + 1) % ROTATING.length), 2200); return () => clearInterval(t); }, []);
  const [tab, setTab] = useState('overview');
  const [route, setRoute] = useState(() => location.hash.replace(/^#/, '') || '/');
  useEffect(() => {
    const scrolls = {};
    let current = location.hash || '#/';
    const onHash = () => {
      scrolls[current] = window.scrollY;
      current = location.hash || '#/';
      setRoute(current.replace(/^#/, '') || '/');
      requestAnimationFrame(() => window.scrollTo(0, scrolls[current] || 0));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = (path) => { location.hash = path; };
  const routeParts = route.split('/').filter(Boolean);
  const routeYear = routeParts[0] === 'world-cup' ? Number(routeParts[1]) : null;
  const routeMatchId = routeParts[2] === 'match' ? Number(routeParts[3]) : null;
  const routePlayer = routeParts[0] === 'player' ? decodeURIComponent(routeParts.slice(1).join('/')) : null;
  const page = routeYear ? 'detail' : 'home';
  const [source, setSource] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    fetch('/api/world-cups')
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { setCups(data); setSelected(data[data.length - 1]); setSource(''); })
      .catch(() => { setCups(fallbackData); setSelected(fallbackData[fallbackData.length - 1]); setSource(''); });
  }, []);

  const titles = useMemo(() => {
    const t = {};
    cups.forEach(w => { t[w.winner] = (t[w.winner] || 0) + 1; });
    return Object.entries(t).map(([team, count]) => ({ team, count })).sort((a, b) => b.count - a.count);
  }, [cups]);

  const q = search.trim().toLowerCase();
  const nq = norm(search.trim());
  const suggestions = nq.length >= 2 && !selectedPlayer
    ? allPlayers.filter(p => norm(p.name).includes(nq))
        .sort((a, b) => (norm(a.name).startsWith(nq) ? 0 : 1) - (norm(b.name).startsWith(nq) ? 0 : 1)
          || b.goals - a.goals)
        .slice(0, 8)
    : [];
  const foundTeams = q ? [...new Set(cups.flatMap(w => [w.winner, w.runnerUp]))]
    .filter(t => t.toLowerCase().includes(q))
    .map(team => ({
      team,
      titles: cups.filter(w => w.winner === team).length,
      finals: cups.filter(w => w.winner === team || w.runnerUp === team).length,
      runnerUps: cups.filter(w => w.runnerUp === team).length,
      winningYears: cups.filter(w => w.winner === team).map(w => w.year),
    })) : [];

  const filtered = cups.filter(w =>
    JSON.stringify(w).toLowerCase().includes(search.toLowerCase()));

  useEffect(() => {
    if (routeYear && cups.length) {
      const w = cups.find(c => c.year === routeYear);
      if (w) setSelected(w);
    }
    if (routePlayer) {
      const p = allPlayers.find(x => x.name === routePlayer);
      if (p) setSelectedPlayer(p);
    } else if (route === '/' || route.startsWith('/category')) setSelectedPlayer(null);
    if (routeParts[0] === 'category' && routeParts[1]) setCategory(routeParts[1]);
    if (route === '/') setCategory('all');
  }, [route, cups]);

  const scorers = [...cups].sort((a, b) => b.topScorerGoals - a.topScorerGoals);
  const players = cups.filter(w => w.playerOfTournament);
  const keepers = cups.filter(w => w.bestGoalkeeper);

  return (
    <div className="layout" data-theme={theme}>
      <aside className="sidebar">
        <div className="logo">Historia</div>
        <p className="side-sub">World Cup History<br />1930 — 2022</p>
        <nav>
          {CATEGORIES.map(c => (
            <button key={c.id} className={category === c.id ? 'nav active' : 'nav'}
              onClick={() => go(c.id === 'all' ? '/' : `/category/${c.id}`)}>{c.label}</button>
          ))}
        </nav>
        <div className="side-foot">
          <div>{cups.length} tournaments</div>
          <div>{titles.length} champion teams</div>
          <div className="muted">{source}</div>
        </div>
      </aside>

      <div className="main">
        <div className="pill-header">
          <button className="pill-logo" onClick={() => go('/')}>Historia</button>
          <nav className="pill-nav">
            {CATEGORIES.map(c => (
              <button key={c.id} className={page === 'home' && category === c.id ? 'pill-link active' : 'pill-link'}
                onClick={() => go(c.id === 'all' ? '/' : `/category/${c.id}`)}>{c.label}</button>
            ))}
          </nav>
          <a className="pill-cta" href="https://github.com/Saeed-20/historia" target="_blank" rel="noreferrer">GitHub</a>
        </div>
        {page === 'home' && !routePlayer && (<>
        <header className="hero hero-animated">
          <p className="hero-kicker">Football History Archive · 1930 — 2022</p>
          <BlurText text="HISTORIA" className="grunge-title" delay={80} animateBy="letters" />
          <h2 className="grunge-sub"><span className="orange-line" /> Every World Cup. Every <RotatingText texts={['legend.','champion.','goal.','story.']} rotationInterval={2200} /></h2>
          <p>The definitive chronicle of the greatest tournament on earth. Every final, every legend,
            every goal and every match that changed football forever — 22 editions, 965 matches, {allPlayers.length.toLocaleString()} players.</p>
          <div className="hero-ctas">
            <button className="cta-black" onClick={() => go('/world-cup/1930')}>Start the journey →</button>
            <button className="cta-link" onClick={() => go('/category/finals')}>View timeline ↗</button>
          </div>
          <div className="search-wrap">
            <input className="search" placeholder="Search any player, team or year... e.g. Messi, 2022, Brazil"
              value={search} onChange={e => { setSearch(e.target.value); setSelectedPlayer(null); setCategory('all'); }} />
            {suggestions.length > 0 && (
              <div className="suggestions">
                {suggestions.map(p => (
                  <button key={p.name + p.years.join()} className="suggestion"
                    onClick={() => go(`/player/${encodeURIComponent(p.name)}`)}>
                    <span>{p.name}</span>
                    <span className="muted">{p.team} · {p.years[0]}–{p.years[p.years.length - 1]} · {p.goals} goals</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className="muted" style={{marginTop:10}}>{allPlayers.length.toLocaleString()} players in the database — every World Cup squad from 1930 to 2022. Type a name and pick from the list.</p>
          <HeroChampions cups={cups} go={go} />
          <div className="hero-stats">
            <div><strong><CountUp to={22} duration={1.8} /></strong><span>World Cups</span></div>
            <div><strong><CountUp to={965} duration={2.2} separator="," /></strong><span>Matches</span></div>
            <div><strong><CountUp to={allPlayers.length} duration={2.6} separator="," /></strong><span>Players</span></div>
            <div><strong><CountUp to={8} duration={1.4} /></strong><span>Champion teams</span></div>
          </div>
        </header>

        <ScrollVelocity texts={[cups.map(w => `${w.year} ${w.winner}`).join('  ✦  ') + '  ✦  ']} velocity={55} className="marquee" />
        </>)}

        {routePlayer && selectedPlayer && (
          <button className="back" onClick={() => history.back()}>← Back</button>
        )}
        {routePlayer && selectedPlayer && (
          <section className="panel search-results">
            <div className="player-card">
              <h3 className="player-name"><TrueFocus sentence={selectedPlayer.name} borderColor="#f2620f" glowColor="rgba(242,98,15,.35)" animationDuration={0.6} pauseBetweenAnimations={1.2} /> <span className="muted">{selectedPlayer.team}</span></h3>
              <p className="muted">{selectedPlayer.position}
                {selectedPlayer.birthDate && <> · Born {selectedPlayer.birthDate} · Age {ageNow(selectedPlayer.birthDate)}</>}
              </p>
              <Reveal><div className="facts">
                <div className="fact"><span>World Cups</span><strong>{selectedPlayer.worldCups}</strong><em>{selectedPlayer.years.join(', ')}</em></div>
                <div className="fact"><span>Matches</span><strong>{selectedPlayer.matches ?? '—'}</strong>
                  {selectedPlayer.starts != null && <em>{selectedPlayer.starts} starts · {selectedPlayer.subApps} as substitute</em>}
                  {selectedPlayer.matches == null && <em>Match records start in 1970</em>}</div>
                <div className="fact"><span>Goals</span><strong>{selectedPlayer.goals}</strong>
                  {selectedPlayer.penaltyGoals > 0 && <em>{selectedPlayer.penaltyGoals} from penalties</em>}</div>
                {selectedPlayer.assists != null &&
                  <div className="fact"><span>Assists</span><strong>{selectedPlayer.assists}</strong></div>}
                {selectedPlayer.yellowCards != null &&
                  <div className="fact"><span>Cards</span><strong>{selectedPlayer.yellowCards} · {selectedPlayer.redCards}</strong></div>}
                <div className="fact"><span>Titles</span><strong>{'★'.repeat(selectedPlayer.titles) || '0'}</strong><em>{selectedPlayer.titles} World Cup{selectedPlayer.titles === 1 ? '' : 's'} won</em></div>
                {selectedPlayer.birthDate &&
                  <div className="fact"><span>Age at World Cups</span><strong>{selectedPlayer.years[0] - Number(selectedPlayer.birthDate.slice(0, 4))}–{selectedPlayer.years[selectedPlayer.years.length - 1] - Number(selectedPlayer.birthDate.slice(0, 4))}</strong><em>First to last tournament</em></div>}
              </div></Reveal>
              {selectedPlayer.note && <p className="muted" style={{marginTop:10}}>{selectedPlayer.note}</p>}
              <button className="nav" style={{marginTop:14}} onClick={() => history.back()}>← Back</button>
            </div>
          </section>
        )}

        {page === 'home' && !routePlayer && q && !selectedPlayer && (
          <section className="panel search-results">
            <h2>Results for "{search}"</h2>
            {suggestions.length > 0 && <p className="muted">Pick a player from the list under the search bar to see only their full record </p>}
            {foundTeams.length === 0 && filtered.length === 0 && suggestions.length === 0 &&
              <p className="muted">No player, team or World Cup found. Try Messi, Ronaldo, Brazil, 2022...</p>}
            {foundTeams.map(t => (
              <div className="player-card" key={t.team}>
                <h3><Flag team={t.team} /> {t.team}</h3>
                <div className="facts">
                  <div className="fact"><span>Titles</span><strong>{t.titles}</strong><em>{t.winningYears.join(', ') || 'No titles yet'}</em></div>
                  <div className="fact"><span>Finals played</span><strong>{t.finals}</strong></div>
                  <div className="fact"><span>Runner-up</span><strong>{t.runnerUps}</strong></div>
                </div>
              </div>
            ))}
            {filtered.length > 0 && <p className="muted" style={{marginTop:12}}>{filtered.length} World Cup{filtered.length === 1 ? '' : 's'} match below </p>}
          </section>
        )}


        {page === 'home' && !routePlayer && category === 'all' && (<>
          <div className="section-head"><span>01</span><h2>All World Cups</h2>
            <p className="muted">Open any edition for its matches, scorers and story.</p></div>
          <main className="grid">
            {filtered.map((w, i) => (
              <button key={w.year} style={{ animationDelay: `${i * 40}ms` }}
                className={'card' + (selected?.year === w.year ? ' active' : '')}
                onClick={() => { setTab('overview'); go(`/world-cup/${w.year}`); }}>
                <div className="card-img"><img src={IMG(imgForYear(w.year))} alt={`${w.year} FIFA World Cup official poster`} loading="lazy" />
                  <span className="card-badge">{w.year}</span></div>
                <div className="card-year">{w.year} <span className="card-host">{w.host}</span></div>
                <div className="card-winner"><Flag team={w.winner} /> {w.winner}</div>
              </button>
            ))}
          </main>
        </>)}

        {page === 'home' && !routePlayer && category === 'titles' && (
          <section className="panel">
            <h2><GradientText colors={['#141310','#f2620f','#141310']} animationSpeed={6}>Titles by Team</GradientText></h2>
            {titles.map((t, i) => (
              <div className="row" key={t.team}>
                <span className="rank">{i + 1}</span>
                <span className="row-main"><Flag team={t.team} /> {t.team}</span>
                <span className="stars">{'★'.repeat(t.count)}</span>
                <strong><CountUp to={t.count} duration={1.2} /></strong>
                <div className="bar"><motion.div initial={{ width: 0 }} whileInView={{ width: `${t.count / titles[0].count * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.08, ease: 'easeOut' }} /></div>
              </div>
            ))}
          </section>
        )}

        {page === 'home' && !routePlayer && category === 'scorers' && (
          <section className="panel">
            <h2><GradientText colors={['#141310','#f2620f','#141310']} animationSpeed={6}>Top Scorers — most goals in a single tournament</GradientText></h2>
            {scorers.map((w, i) => (
              <button className="row clickable" key={w.year} onClick={() => { setTab('overview'); go(`/world-cup/${w.year}`); }}>
                <span className="rank">{i + 1}</span>
                <span className="row-main">{w.topScorer}</span>
                <span className="muted">{w.year} · <Flag team={w.winner} /> {w.winner}</span>
                <strong>{w.topScorerGoals} goals</strong>
              </button>
            ))}
          </section>
        )}

        {page === 'home' && !routePlayer && category === 'players' && (
          <section className="panel">
            <h2><GradientText colors={['#141310','#f2620f','#141310']} animationSpeed={6}>Player of the Tournament (Golden Ball)</GradientText></h2>
            <p className="muted">This award began in 1982.</p>
            {players.map(w => (
              <button className="row clickable" key={w.year} onClick={() => { setTab('overview'); go(`/world-cup/${w.year}`); }}>
                <span className="rank">{w.year}</span>
                <span className="row-main">{w.playerOfTournament}</span>
                <span className="muted">Champions: <Flag team={w.winner} /> {w.winner}</span>
              </button>
            ))}
          </section>
        )}

        {page === 'home' && !routePlayer && category === 'keepers' && (
          <section className="panel">
            <h2><GradientText colors={['#141310','#f2620f','#141310']} animationSpeed={6}>Best Goalkeepers (Golden Glove)</GradientText></h2>
            <p className="muted">This award began in 1994.</p>
            {keepers.map(w => (
              <button className="row clickable" key={w.year} onClick={() => { setTab('overview'); go(`/world-cup/${w.year}`); }}>
                <span className="rank">{w.year}</span>
                <span className="row-main">{w.bestGoalkeeper}</span>
                <span className="muted">Champions: <Flag team={w.winner} /> {w.winner}</span>
              </button>
            ))}
          </section>
        )}

        {page === 'home' && !routePlayer && category === 'finals' && (
          <section className="panel">
            <h2><GradientText colors={['#141310','#f2620f','#141310']} animationSpeed={6}>All Finals</GradientText></h2>
            {cups.map(w => (
              <button className="row clickable" key={w.year} onClick={() => { setTab('overview'); go(`/world-cup/${w.year}`); }}>
                <span className="rank">{w.year}</span>
                <span className="row-main"><Flag team={w.winner} /> {w.winner} <em>{w.finalScore}</em> <Flag team={w.runnerUp} /> {w.runnerUp}</span>
                <span className="muted">{w.host}</span>
              </button>
            ))}
          </section>
        )}

        {page === 'detail' && routeMatchId == null && selected && (
          <div className="detail-page">
            <button className="back" onClick={() => history.back()}>← Back</button>
            <div className="dp-hero">
              <img className="dp-img" src={IMG(imgForYear(selected.year))} alt="" />
              <div className="detail-year">{selected.year}</div>
              <div>
                <h2><Flag team={selected.winner} /> {selected.winner}</h2>
                <p className="muted">FIFA World Cup {selected.year} · Host: {selected.host}</p>
                <p className="dp-final">Final: {selected.winner} {selected.finalScore} {selected.runnerUp}</p>
              </div>
            </div>
            <div className="tabs">
              {[['overview','Overview'],['matches','Matches'],['players','Players & Awards'],['final','Final']].map(([id,label]) => (
                <button key={id} className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)}>{label}</button>
              ))}
            </div>
            <AnimatePresence mode="wait"><motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.32, ease: 'easeOut' }}>
            {tab === 'overview' && (
              <div className="facts">
                <div className="fact"><span>Champions</span><strong><Flag team={selected.winner} /> {selected.winner}</strong><em>{selected.year}</em></div>
                <div className="fact"><span>Runner-up</span><strong><Flag team={selected.runnerUp} /> {selected.runnerUp}</strong><em>Final {selected.finalScore}</em></div>
                <div className="fact"><span>Host</span><strong>{selected.host}</strong><em>FIFA World Cup</em></div>
                <div className="fact"><span>Top Scorer</span><strong>{selected.topScorer}</strong><em>{selected.topScorerGoals} goals</em></div>
              </div>
            )}

            {tab === 'matches' && (
              <section className="panel">
                <h2>All matches — {selected.year}</h2>
                <p className="muted">{(matchesData[selected.year] || []).length} matches. Open any match for goal scorers with minutes, venue and date.</p>
                {(matchesData[selected.year] || []).map((m, mi) => (
                  <motion.button className="row clickable match-row" key={m.id}
                    initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.45, delay: Math.min(mi % 8, 7) * 0.05, ease: 'easeOut' }}
                    whileHover={{ x: 6 }} whileTap={{ scale: 0.99 }}
                    onClick={() => go(`/world-cup/${selected.year}/match/${m.id}`)}>
                    <span className="rank">{m.date ? m.date.slice(5) : ''}</span>
                    <span className="row-main"><ScoreLine m={m} /></span>
                    <span className="muted">{m.group || m.round}{m.ground ? ` · ${m.ground}` : ''}</span>
                    {sortedGoals(m).length > 0 &&
                      <span className="match-goals">
                        {sortedGoals(m).map(g=>`${g.name} ${g.minute}'${g.penalty ? ' (pen)' : ''}${g.owngoal ? ' (OG)' : ''}`).join(' · ')}
                      </span>}
                  </motion.button>
                ))}
              </section>
            )}
            {tab === 'players' && (
              <div className="facts">
                <div className="fact"><span>Golden Boot</span><strong>{selected.topScorer}</strong><em>{selected.topScorerGoals} goals</em></div>
                <div className="fact"><span>Golden Ball</span><strong>{selected.playerOfTournament || 'Award did not exist yet'}</strong><em>Player of the Tournament</em></div>
                <div className="fact"><span>Golden Glove</span><strong>{selected.bestGoalkeeper || 'Award did not exist yet'}</strong><em>Best Goalkeeper</em></div>
              </div>
            )}
            {tab === 'final' && (
              <div className="final-box">
                <div className="final-team"><Flag team={selected.winner} /><strong>{selected.winner}</strong></div>
                <div className="final-score">{selected.finalScore}</div>
                <div className="final-team"><Flag team={selected.runnerUp} /><strong>{selected.runnerUp}</strong></div>
                <p className="muted">Host: {selected.host} · {selected.year}</p>
              </div>
            )}
            </motion.div></AnimatePresence>
            <div className="dp-nav">
              <button className="back" onClick={() => { const i = cups.findIndex(w => w.year === selected.year); if (i > 0) go(`/world-cup/${cups[i-1].year}`); }}>← Previous World Cup</button>
              <button className="back" onClick={() => { const i = cups.findIndex(w => w.year === selected.year); if (i < cups.length-1) go(`/world-cup/${cups[i+1].year}`); }}>Next World Cup →</button>
            </div>
          </div>
        )}


        {page === 'detail' && routeMatchId != null && selected && (() => {
          const m = (matchesData[selected.year] || []).find(x => x.id === routeMatchId);
          if (!m) return <section className="panel"><h2>Match not found</h2>
            <button className="back" onClick={() => history.back()}>← Back</button></section>;
          const goals = sortedGoals(m);
          const ht = halfTimeScore(m);
          return (
            <div className="detail-page">
              <button className="back" onClick={() => history.back()}>← Back to {selected.year} matches</button>
              <div className="dp-hero">
                <img className="dp-img" src={IMG(imgForYear(selected.year))} alt={`${selected.year} FIFA World Cup official poster`} />
                <div>
                  <p className="muted">{m.group || m.round} · FIFA World Cup {selected.year}</p>
                  <h2><Flag team={m.team1} /> {m.team1} vs <Flag team={m.team2} /> {m.team2}</h2>
                  <p className="dp-final match-score-big">{(m.et || m.ft) ? `${(m.et || m.ft)[0]} – ${(m.et || m.ft)[1]}` : 'Score unavailable'}
                    {m.p ? ` · Penalties ${m.p[0]}–${m.p[1]}` : ''}{m.et ? ' · After extra time' : ''}</p>
                </div>
              </div>
              <div className="facts">
                <div className="fact"><span>Date</span><strong>{m.date || '—'}</strong>{m.time && <em>Kick-off {m.time}</em>}</div>
                <div className="fact"><span>Venue</span><strong>{m.ground || '—'}</strong></div>
                <div className="fact"><span>Half-time</span><strong>{`${ht[0]} – ${ht[1]}`}</strong></div>
                <div className="fact"><span>Round</span><strong>{m.round || '—'}</strong>{m.group && <em>{m.group}</em>}</div>
              </div>
              <section className="panel">
                <h2>Goal scorers</h2>
                {goals.length === 0 && <p className="muted">No goals in this match.</p>}
                {goals.length > 0 && (<>
                  <div className="goal-teams" aria-hidden="true">
                    <span className="goal-teams-left"><Flag team={m.team1} /> {m.team1}</span>
                    <span className="goal-teams-right">{m.team2} <Flag team={m.team2} /></span>
                  </div>
                  <ol className="goal-timeline">
                    {goals.map((g, i) => (
                      <li className={`goal-item goal-side-${g.side}`} key={i}>
                        <span className="goal-cell goal-cell-left">
                          {g.side === 1 && (<>
                            <span className="goal-name">{g.name}{g.penalty ? ' (penalty)' : ''}{g.owngoal ? ' (own goal)' : ''}</span>
                            <span className="goal-minute">{g.minute}'</span>
                          </>)}
                        </span>
                        <span className="goal-dot" aria-hidden="true" />
                        <span className="goal-cell goal-cell-right">
                          {g.side === 2 && (<>
                            <span className="goal-minute">{g.minute}'</span>
                            <span className="goal-name">{g.name}{g.penalty ? ' (penalty)' : ''}{g.owngoal ? ' (own goal)' : ''}</span>
                          </>)}
                        </span>
                      </li>
                    ))}
                  </ol>
                </>)}
              </section>
            </div>
          );
        })()}

        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-logo">Historia</div>
              <p>Every World Cup. Every Legend. One History. The complete archive of the FIFA World Cup, from Uruguay 1930 to Qatar 2022.</p>
              <div className="made-by">Made by <strong>Saeed</strong></div>
            </div>
            <nav className="footer-col" aria-label="Explore">
              <h3>Explore</h3>
              {CATEGORIES.map(c => (
                <button key={c.id} className="footer-link" onClick={() => go(c.id === 'all' ? '/' : `/category/${c.id}`)}>{c.label}</button>
              ))}
            </nav>
            <div className="footer-col">
              <h3>The Archive</h3>
              <div className="footer-stat"><strong>22</strong><span>World Cup editions</span></div>
              <div className="footer-stat"><strong>965</strong><span>Matches recorded</span></div>
              <div className="footer-stat"><strong>{allPlayers.length.toLocaleString()}</strong><span>Players profiled</span></div>
              <div className="footer-stat"><strong>1930 — 2022</strong><span>Years covered</span></div>
            </div>
            <div className="footer-col">
              <h3>Connect</h3>
              <div className="socials">
            <a href="https://github.com/Saeed-20" target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.28.41.36.78 1.06 0 2.14v3.17c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
            </a>
            <a href="https://www.instagram.com/unfathomable_idiot" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.6" cy="6.4" r="1.3" fill="currentColor" stroke="none"/></svg>
            </a>
            <a href="https://www.facebook.com/profile.php?id=61562282622341" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46H15.2c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0 0 22 12z"/></svg>
            </a>
            <a href="https://wa.me/" target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.9-4.45 9.9-9.91C21.94 6.45 17.5 2 12.04 2zm0 18.13a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.54-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.13-1.47-.72-1.69-.81-.23-.08-.4-.12-.56.13-.17.25-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28z"/></svg>
            </a>
          </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Historia. All rights reserved.</span>
            <span>Football History Archive · 1930 — 2022</span>
          </div>
          <div className="giant-wordmark" aria-hidden="true">{"HISTORIA".split("").map((ch,i)=><span key={i} style={{animationDelay:`${i*60}ms`}}>{ch}</span>)}</div>
        </footer>
      </div>
    </div>
  );
}
