import { useEffect, useMemo, useState } from 'react';
import fallbackData from './data.json';
import allPlayers from './allPlayers.json';
import matchesData from './matches.json';
import playerPhotos from './playerPhotos.json';
import teamHistories from './teamHistories.json';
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
  const team = (name, side) => <TeamLink team={name} className={winner === side ? 'winner-name' : ''} />;
  return (<>
    {team(m.team1, 1)}{' '}
    <strong className="scoreline">{score}</strong>{' '}
    {team(m.team2, 2)}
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
  Iran:'ir', 'Saudi Arabia':'sa', Qatar:'qa', Egypt:'eg', Tunisia:'tn', Algeria:'dz', 'South Africa':'za',
  Bolivia:'bo', "Côte d'Ivoire":'ci', 'Ivory Coast':'ci', 'Czech Republic':'cz', USA:'us',
  'Bosnia-Herzegovina':'ba', 'Bosnia and Herzegovina':'ba', 'North Korea':'kp', 'Northern Ireland':'gb-nir',
  'Republic of Ireland':'ie', 'New Zealand':'nz', 'Trinidad and Tobago':'tt', Angola:'ao', Bulgaria:'bg', China:'cn', 'Costa Rica':'cr', Cuba:'cu', 'Dutch East Indies':'id', 'East Germany':'de', 'El Salvador':'sv', Haiti:'ht', Honduras:'hn', Iceland:'is', Iraq:'iq', Israel:'il', Jamaica:'jm', Kuwait:'kw', Norway:'no', Panama:'pa', Romania:'ro', Slovakia:'sk', Slovenia:'si', Togo:'tg', 'United Arab Emirates':'ae', Zaire:'cd', 'Cape Verde':'cv', 'Curaçao':'cw', Jordan:'jo', Uzbekistan:'uz', 'DR Congo':'cd' };
const Flag = ({ team }) => FLAG_CODES[team]
  ? <img className="flag-img" src={`${import.meta.env.BASE_URL}images/flags/${FLAG_CODES[team]}.png`} alt={`${team} flag`} loading="lazy" />
  : <span className="flag-img flag-fallback" aria-hidden="true">{team.split(' ').map(x=>x[0]).slice(0,2).join('')}</span>;

const goTeam = team => { location.hash = `/team/${encodeURIComponent(team)}`; };
// Clickable team name/flag anywhere. Span (not button) so it can sit inside
// card/match buttons without invalid nesting; stops the parent click.
const TeamLink = ({ team, className = '' }) => (
  <span className={`team-link ${className}`} role="link" tabIndex={0} title={`${team} — World Cup history`}
    onClick={e => { e.stopPropagation(); goTeam(team); }}
    onKeyDown={e => { if (e.key === 'Enter') { e.stopPropagation(); goTeam(team); } }}>
    <Flag team={team} />{team}
  </span>
);
const findPlayer = name => {
  if (!name) return null;
  const n = norm(name.trim());
  return allPlayers.find(x => norm(x.name) === n)
    || allPlayers.find(x => norm(x.name).includes(n) || n.includes(norm(x.name))) || null;
};
const goPlayer = (name, award, year) => {
  const p = findPlayer(name);
  const label = p ? p.name : name;
  const qs = award ? `?award=${award}&year=${year}` : '';
  location.hash = `/player/${encodeURIComponent(label)}${qs}`;
};
const PlayerLink = ({ name, award, year, className = '' }) => (
  <span className={`player-link ${className}`} role="link" tabIndex={0} title={`${name} — World Cup history`}
    onClick={e => { e.stopPropagation(); goPlayer(name, award, year); }}
    onKeyDown={e => { if (e.key === 'Enter') { e.stopPropagation(); goPlayer(name, award, year); } }}>{name}</span>
);
// Split joint award winners ("Garrincha, Vava, ...") into individual links.
const AwardNames = ({ names, award, year }) => (
  <>{String(names || '').split(', ').map((n, i, a) => (
    <span key={n} className="award-name">{i > 0 && ', '}<PlayerPhoto name={n} /><PlayerLink name={n} award={award} year={year} /></span>))}</>
);

// Real player photo where a freely licensed one exists, initials otherwise.
const photoSlug = n => norm(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const PlayerPhoto = ({ name, size = '' }) => {
  const slug = photoSlug(name || '');
  const [err, setErr] = useState(false);
  if (playerPhotos.includes(slug) && !err) return (
    <img className={`player-photo ${size}`} src={`${import.meta.env.BASE_URL}images/players/${slug}.jpg`}
      alt={name} loading="lazy" onError={() => setErr(true)} />);
  const initials = String(name || '?').split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  return <span className={`player-photo player-initials ${size}`} aria-hidden="true">{initials}</span>;
};

const ROUND_RANK = r => {
  if (!r) return 1;
  if (/^Final$/i.test(r)) return 7;
  if (/third/i.test(r)) return 6;
  if (/semi/i.test(r)) return 5;
  if (/quarter/i.test(r)) return 4;
  if (/round of 16/i.test(r)) return 3;
  if (/round of 32/i.test(r)) return 2;
  if (/final round/i.test(r)) return 6;
  return 1;
};
const FINISH_LABEL = { 7: 'Final', 6: 'Third-place match', 5: 'Semi-finals', 4: 'Quarter-finals', 3: 'Round of 16', 2: 'Round of 32', 1: 'Group stage' };
// Full World Cup record for a team, computed from every recorded match.
const TEAM_ALIASES = { Germany:['Germany','West Germany'], 'West Germany':['Germany','West Germany'],
  'United States':['United States','USA'], USA:['United States','USA'] };
const teamStats = (team, cups) => {
  const names = TEAM_ALIASES[team] || [team];
  const years = {}; let P=0,W=0,D=0,L=0,GF=0,GA=0; const wins=[]; const h2h={};
  Object.entries(matchesData).forEach(([year, ms]) => ms.forEach(m => {
    const side = names.includes(m.team1) ? 1 : names.includes(m.team2) ? 2 : 0;
    if (!side) return;
    const score = m.et || m.ft; if (!score) return;
    const gf = score[side-1], ga = score[2-side];
    const opp = side === 1 ? m.team2 : m.team1;
    const y = years[year] ||= { year:+year, P:0,W:0,D:0,L:0,GF:0,GA:0, rank:0, pens:0 };
    P++; y.P++; GF+=gf; GA+=ga; y.GF+=gf; y.GA+=ga;
    y.rank = Math.max(y.rank, ROUND_RANK(m.round));
    const res = gf>ga?'W':gf<ga?'L':'D';
    if (res==='W'){W++;y.W++;wins.push({year:+year,opp,gf,ga,margin:gf-ga,round:m.round});}
    else if (res==='L'){L++;y.L++;} else {D++;y.D++;}
    if (m.p) y.pens++;
    if (names.includes(opp)) return; const h = h2h[opp] ||= { opp, P:0,W:0,D:0,L:0,GF:0,GA:0 };
    h.P++; h.GF+=gf; h.GA+=ga; h[res]++;
  }));
  const cupOf = y => cups.find(c=>c.year===y) || fallbackData.find(c=>c.year===y);
  const editions = Object.values(years).sort((a,b)=>a.year-b.year).map(y=>{
    const c = cupOf(y.year);
    const finish = names.includes(c?.winner) ? 'Champions' : names.includes(c?.runnerUp) ? 'Runners-up' : (y.year === 1950 && y.rank === 6 ? 'Final round' : FINISH_LABEL[y.rank]);
    return { ...y, host:c?.host, finish };
  });
  const titles = editions.filter(e=>e.finish==='Champions');
  const finals = editions.filter(e=>['Champions','Runners-up'].includes(e.finish));
  const best = titles.length ? `Champions (${titles.map(t=>t.year).join(', ')})`
    : finals.length ? `Runners-up (${finals.map(t=>t.year).join(', ')})`
    : editions.length ? editions.reduce((a,e)=> (e.rank>(a?.rank||0)?e:a), null).finish : '—';
  // Team's own top scorers from goal records (own goals excluded).
  const scorers = {};
  Object.values(matchesData).flat().forEach(m=>{
    [[m.goals1,m.team1],[m.goals2,m.team2]].forEach(([gs,credited])=>{
      (gs||[]).forEach(g=>{ const own = g.owngoal ? (credited===m.team1?m.team2:m.team1) : credited;
        if (names.includes(own) && !g.owngoal) { let nm = g.name;
          if (!nm.includes(' ')) { const c = allPlayers.filter(x => x.name.split(' ').pop() === nm && names.includes(x.team.split(' / ')[0]));
            if (c.length === 1) nm = c[0].name; }
          scorers[nm]=(scorers[nm]||0)+1; } });
    });
  });
  return { team, P,W,D,L,GF,GA, editions, titles, finals, best,
    biggestWins: wins.sort((a,b)=>b.margin-a.margin||b.gf-a.gf).slice(0,5),
    topScorers: Object.entries(scorers).map(([name,goals])=>({name,goals})).sort((a,b)=>b.goals-a.goals).slice(0,8),
    rivals: Object.values(h2h).sort((a,b)=>b.P-a.P).slice(0,6),
    firstYear: editions[0]?.year, lastYear: editions[editions.length-1]?.year };
};

// Every team that has ever played at a World Cup. Germany includes West
// Germany and United States includes USA; other historical states
// (Soviet Union, Yugoslavia, Czechoslovakia, East Germany, Zaire,
// Dutch East Indies, Serbia and Montenegro) are listed as themselves.
const ALL_TEAMS = [...new Set(Object.values(matchesData).flat().flatMap(m=>[m.team1,m.team2]))]
  .filter(t=>!['West Germany','USA'].includes(t)).sort();
// Lightweight card summaries for the Teams grid, computed ONCE in a single
// pass over the matches. The grid must never call teamStats() per team:
// that rescans every match + goal (and filters all 9,393 players for
// single-name scorers) for each of the ~89 teams on every render, which
// froze the Teams page on phones. Full teamStats() is only for one team's
// own history page.
const TEAM_SUMMARIES = (() => {
  const canon = t => t === 'West Germany' ? 'Germany' : t === 'USA' ? 'United States' : t;
  const byTeam = new Map(ALL_TEAMS.map(t => [t, { t, years: new Map(), titles: [], finals: [] }]));
  Object.entries(matchesData).forEach(([year, ms]) => ms.forEach(m => {
    if (!(m.et || m.ft)) return;
    [m.team1, m.team2].forEach(raw => {
      const s = byTeam.get(canon(raw)); if (!s) return;
      const rank = ROUND_RANK(m.round);
      s.years.set(+year, Math.max(s.years.get(+year) || 0, rank));
    });
  }));
  fallbackData.forEach(c => {
    byTeam.get(canon(c.winner))?.titles.push(c.year);
    byTeam.get(canon(c.winner))?.finals.push(c.year);
    byTeam.get(canon(c.runnerUp))?.finals.push(c.year);
  });
  return [...byTeam.values()].map(s => {
    const years = [...s.years.keys()].sort((a, b) => a - b);
    const runnerUpYears = s.finals.filter(y => !s.titles.includes(y));
    let best = '—';
    if (s.titles.length) best = `Champions (${s.titles.join(', ')})`;
    else if (runnerUpYears.length) best = `Runners-up (${runnerUpYears.join(', ')})`;
    else if (years.length) {
      const topYear = years.reduce((a, y) => (s.years.get(y) > s.years.get(a) ? y : a), years[0]);
      best = topYear === 1950 && s.years.get(topYear) === 6 ? 'Final round' : FINISH_LABEL[s.years.get(topYear)];
    }
    return { t: s.t, editions: years.length, titles: s.titles.length, finals: s.finals.length,
      firstYear: years[0], lastYear: years[years.length - 1], best };
  });
})();
const TOTAL_MATCHES = Object.values(matchesData).flat().filter(m => m.ft || m.et).length;
const eraStats = st => {
  const eds = st.editions; if (!eds.length) return {};
  const score = e => (e.finish==='Champions'?10:e.finish==='Runners-up'?7:e.rank) + e.W*0.4;
  let peak = null;
  for (let i=0;i<eds.length;i++){ const win = eds.slice(i,i+3); const sc = win.reduce((a,e)=>a+score(e),0);
    if (!peak || sc>peak.sc) peak = { sc, from: win[0].year, to: win[win.length-1].year,
      label: win.map(e=>`${e.year} ${e.finish}`).join(' · ') }; }
  let gap = { years: 0, from: null, to: null };
  const allYears = fallbackData.map(c=>c.year);
  const played = new Set(eds.map(e=>e.year));
  let run = [];
  allYears.forEach(y=>{ if (!played.has(y)) run.push(y); else { if (run.length>gap.years) gap={years:run.length,from:run[0],to:run[run.length-1]}; run=[]; } });
  if (run.length>gap.years) gap={years:run.length,from:run[0],to:run[run.length-1]};
  return { peak, gap };
};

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
const finalMatchFor = (year, winner, runnerUp) => {
  const ms = matchesData[year] || [];
  return ms.find(m => /^Final$/i.test(m.round || ''))
    || [...ms].reverse().find(m => [m.team1, m.team2].includes(winner) && [m.team1, m.team2].includes(runnerUp))
    || null;
};
const scoreText = m => {
  const sc = m.et || m.ft;
  if (!sc) return 'vs';
  return `${sc[0]}–${sc[1]}${m.p ? ` (${m.p[0]}–${m.p[1]} pens)` : ''}${m.et && !m.p ? ' (aet)' : ''}`;
};
const winnerSide = m => { const sc = m.et || m.ft; return sc ? (sc[0] > sc[1] ? 1 : sc[1] > sc[0] ? 2 : 0) : 0; };
// Static two-sided orange goal timeline (shared by match page + Final tab).
const GoalTimeline = ({ m }) => {
  const goals = sortedGoals(m);
  if (!goals.length) return <p className="muted">No goals in this match.</p>;
  return (<>
    <div className="goal-teams">
      <span className="goal-teams-left"><TeamLink team={m.team1} /></span>
      <span className="goal-teams-right"><TeamLink team={m.team2} /></span>
    </div>
    <ol className="goal-timeline">
      {goals.map((g, i) => (
        <li className={`goal-item goal-side-${g.side}`} key={i}>
          <span className="goal-cell goal-cell-left">
            {g.side === 1 && (<>
              <span className="goal-name"><PlayerLink name={g.name} />{g.penalty ? ' (penalty)' : ''}{g.owngoal ? ' (own goal)' : ''}</span>
              <span className="goal-minute">{g.minute}'</span>
            </>)}
          </span>
          <span className="goal-dot" aria-hidden="true" />
          <span className="goal-cell goal-cell-right">
            {g.side === 2 && (<>
              <span className="goal-minute">{g.minute}'</span>
              <span className="goal-name"><PlayerLink name={g.name} />{g.penalty ? ' (penalty)' : ''}{g.owngoal ? ' (own goal)' : ''}</span>
            </>)}
          </span>
        </li>
      ))}
    </ol>
  </>);
};
// Clean aligned teams + score line used in match/final rows.
const MatchLine = ({ m, teamA, teamB, score }) => {
  const win = m ? winnerSide(m) : 1;
  const a = teamA || m.team1, b = teamB || m.team2;
  return (
    <span className="match-line">
      <span className={`match-team match-team-a${win === 1 ? ' winner-name' : ''}`}><TeamLink team={a} /></span>
      <strong className="match-score">{score || scoreText(m)}</strong>
      <span className={`match-team match-team-b${win === 2 ? ' winner-name' : ''}`}><TeamLink team={b} /></span>
    </span>
  );
};
const ageNow = birthDate => {
  if (!birthDate) return null;
  const b = new Date(birthDate), now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  if (now < new Date(now.getFullYear(), b.getMonth(), b.getDate())) age--;
  return age;
};


const IMG = (n) => `${import.meta.env.BASE_URL}images/${n}.jpg`;


// Hero word scramble (hero only — scores never scramble).
const ScrambleText = ({ words }) => {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(words[0]);
  useEffect(() => {
    if (reduce) { setDisplay(words[0]); return; }
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let wi = 0, raf, timer;
    const scrambleTo = (word) => {
      let frame = 0;
      const step = () => {
        frame++;
        const revealed = Math.floor(frame / 2);
        setDisplay(word.split('').map((c, i) => i < revealed ? c : chars[Math.floor(Math.random() * chars.length)]).join(''));
        if (revealed < word.length) raf = requestAnimationFrame(step);
        else setDisplay(word);
      };
      raf = requestAnimationFrame(step);
    };
    setDisplay(words[0]);
    timer = setInterval(() => { wi = (wi + 1) % words.length; scrambleTo(words[wi]); }, 3600);
    return () => { clearInterval(timer); cancelAnimationFrame(raf); };
  }, [reduce]);
  return <span className="scramble-word" aria-label={words.join(', ')}>{display}</span>;
};

// Magnetic glow button (ReactBits/Motion pattern): desktop fine-pointer
// hover pulls the button toward the cursor; touch/phone stays normal.
const MagneticButton = ({ className = '', onClick, children }) => {
  const reduce = useReducedMotion();
  const [t, setT] = useState({ x: 0, y: 0 });
  const canPull = () => !reduce && typeof window !== 'undefined'
    && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const onMove = (e) => {
    if (!canPull() || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (v, max) => Math.max(-max, Math.min(max, v));
    setT({
      x: clamp((e.clientX - r.left - r.width / 2) * 0.28, 16),
      y: clamp((e.clientY - r.top - r.height / 2) * 0.38, 11),
    });
  };
  return (
    <motion.button type="button" className={`magnetic-btn ${className}`} onClick={onClick}
      onPointerMove={onMove} onPointerLeave={() => setT({ x: 0, y: 0 })}
      animate={{ x: t.x, y: t.y }}
      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 18, mass: 0.6 }}>
      {children}
    </motion.button>
  );
};

// Horizontal scroll champions strip: every edition, newest first.
const ChampionsStrip = ({ cups, go }) => {
  const list = [...(cups.length ? cups : fallbackData)].sort((a, b) => b.year - a.year);
  return (
    <section className="champions-strip" aria-label="Champions by edition">
      <h3 className="strip-title">Champions — scroll</h3>
      <div className="strip-track">
        {list.map(w => (
          <button key={w.year} type="button" className="strip-card" onClick={() => go(`/world-cup/${w.year}`)}
            aria-label={`${w.year} ${w.winner}, champions`}>
            <img src={IMG(`champions/${w.year}`)} alt={`${w.winner}, champions ${w.year}`} loading="lazy" />
            <span className="strip-label"><Flag team={w.winner} /> {w.year} {w.winner}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

// Hero champions carousel: every edition's champion photo, shuffled order.
const HeroChampions = ({ cups, go }) => {
  const reduce = useReducedMotion();
  const [order] = useState(() => {
    // Hero only: high-resolution landscape champions photos (>=1000px wide).
    // Low-res/portrait editions stay in cards/strip, never stretched full-screen.
    const HERO_YEARS = [1934, 1938, 1986, 1990, 1998, 2006, 2014, 2018, 2022, 2026];
    const years = [...HERO_YEARS];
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
          initial={reduce ? false : { opacity: 0, scale: 1.03 }}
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
        <span className="hero-caption-main"><Flag team={cup.winner} /> {year} · {cup.winner}</span><span className="hero-caption-sub">Champions — {cup.host}</span>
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
  { id: 'teams', label: 'Teams' },
];

export default function App() {
  const [cups, setCups] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState('all');
  const [theme, setTheme] = useState('royal');
  const reduceMotion = useReducedMotion();
  // (Removed an unused 2.2s rotating-word timer: it re-rendered the whole
  // app forever and made heavy pages like Teams repeatedly recompute.)
  const [tab, setTab] = useState('overview');
  const [teamSort, setTeamSort] = useState('titles');
  const [teamQuery, setTeamQuery] = useState('');
  const teamRows = useMemo(() => TEAM_SUMMARIES
    .filter(s => norm(s.t).includes(norm(teamQuery.trim())))
    .sort((a, b) => teamSort === 'name' ? a.t.localeCompare(b.t)
      : teamSort === 'editions' ? b.editions - a.editions || b.titles - a.titles
      : b.titles - a.titles || b.finals - a.finals || b.editions - a.editions),
  [teamQuery, teamSort]);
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
  const [pendingSection, setPendingSection] = useState(null);
  const scrollToSection = (id) => document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const goHome = () => { if (route === '/') window.scrollTo({ top: 0, behavior: 'smooth' }); else go('/'); };
  const goSection = (id) => { setSearch(''); if (id === 'all') go('/'); else go(`/category/${id}`); window.scrollTo(0,0); };
  useEffect(() => { if (route === '/' && pendingSection) { const t = setTimeout(() => { scrollToSection(pendingSection); setPendingSection(null); }, 350); return () => clearTimeout(t); } }, [route, pendingSection]);
  const routeParts = route.split('/').filter(Boolean);
  const routeYear = routeParts[0] === 'world-cup' ? Number(routeParts[1]) : null;
  const routeMatchId = routeParts[2] === 'match' ? Number(routeParts[3]) : null;
  const routePlayerRaw = routeParts[0] === 'player' ? decodeURIComponent(routeParts.slice(1).join('/')) : null;
  const [routePlayer, playerQuery] = routePlayerRaw ? routePlayerRaw.split('?') : [null, ''];
  const playerAward = new URLSearchParams(playerQuery || '');
  const routeTeam = routeParts[0] === 'team' ? decodeURIComponent(routeParts.slice(1).join('/')) : null;
  const page = routeYear ? 'detail' : routeTeam ? 'team' : 'home';
  const isHome = route === '/';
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
    cups.forEach(w => { const k = w.winner === 'West Germany' ? 'Germany' : w.winner; t[k] = (t[k] || 0) + 1; });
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
  const canonTeam = t => t === 'West Germany' ? 'Germany' : t === 'USA' ? 'United States' : t;
  const foundTeams = q ? [...new Set([...cups.flatMap(w => [w.winner, w.runnerUp]), ...Object.values(matchesData).flat().flatMap(m=>[m.team1,m.team2])].map(canonTeam))]
    .filter(t => t.toLowerCase().includes(q))
    .map(team => ({
      team,
      titles: cups.filter(w => canonTeam(w.winner) === team).length,
      finals: cups.filter(w => canonTeam(w.winner) === team || canonTeam(w.runnerUp) === team).length,
      runnerUps: cups.filter(w => canonTeam(w.runnerUp) === team).length,
      winningYears: cups.filter(w => canonTeam(w.winner) === team).map(w => w.year),
    })) : [];

  const filtered = cups.filter(w =>
    JSON.stringify(w).toLowerCase().includes(search.toLowerCase()));

  useEffect(() => {
    if (routeYear && cups.length) {
      const w = cups.find(c => c.year === routeYear);
      if (w) setSelected(w);
    }
    if (routePlayer) {
      const p = findPlayer(routePlayer);
      if (p) setSelectedPlayer(p);
    } else if (route === '/' || route.startsWith('/category')) setSelectedPlayer(null);
    if (routeParts[0] === 'category' && routeParts[1]) setCategory(routeParts[1]);
    if (route === '/') setCategory('all');
  }, [route, cups]);

  const scorers = [...cups].sort((a, b) => b.topScorerGoals - a.topScorerGoals);
  const players = cups.filter(w => w.playerOfTournament);
  const keepers = cups.filter(w => w.bestGoalkeeper);

  return (
    <div className={`layout min-h-dvh ${isHome ? 'home-layout' : 'inner-layout'}`} data-theme={theme}>

      <div className="main">
        <div className={`home-topnav site-topnav sticky top-0 z-[200]${isHome ? '' : ' inner-topnav'}`}>
          <button className="home-logo" onClick={goHome} aria-label="Historia home">HISTORIA</button>
          <nav className="home-nav" aria-label="Main">
            {[['home','Home'],['titles','Titles'],['scorers','Top Scorers'],['awards','Awards'],['finals','Finals'],['teams','Teams']].map(([id,label]) => {
              const activeNav = isHome ? 'home' : (routeParts[0] === 'category' ? routeParts[1] : null);
              const active = activeNav === id;
              return (
                <button key={id} type="button" aria-current={active ? 'page' : undefined}
                  className={`home-nav-link${id === 'home' ? ' home-button' : ''}${active ? ' active' : ''}`}
                  onClick={() => id === 'home' ? goHome() : goSection(id)}>
                  {active && (
                    <motion.span className="nav-pill" layoutId="historia-nav-pill" aria-hidden="true"
                      transition={reduceMotion ? { duration: 0 } : { type: 'tween', duration: 0.52, ease: [0.65, 0, 0.35, 1] }} />
                  )}
                  <span className="nav-label">{label}</span>
                </button>
              );
            })}
          </nav>
          {isHome && (
          <div className="search-wrap nav-search">
            <input className="search" placeholder="Search player, team or year..."
              aria-label="Search any player, team or year"
              value={search} onChange={e => { setSearch(e.target.value); setSelectedPlayer(null); setCategory('all'); }} />
            {suggestions.length > 0 && (
              <div className="suggestions">
                {suggestions.map(p => (
                  <button key={p.name + p.years.join()} className="suggestion"
                    onClick={() => go(`/player/${encodeURIComponent(p.name)}`)}>
                    <span className="suggestion-name"><PlayerPhoto name={p.name} /><span className="suggestion-label">{p.name}</span></span>
                    <span className="muted">{p.team} · {p.years[0]}–{p.years[p.years.length - 1]} · {p.goals} goals</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          )}
        </div>
        {isHome && (<>
        <header className="hero hero-animated hero-cine relative overflow-hidden">
          <HeroChampions cups={cups} go={go} />
          <div className="hero-shade" aria-hidden="true" />
          <div className="hero-copy">
            <p className="hero-kicker">Football History Archive · 1930 — 2026</p>
            <h2 className="cine-every">Every</h2>
            <h1 className="cine-scramble"><ScrambleText words={['CHAMPIONS', 'LEGENDS', 'GOALS', 'STORIES']} /></h1>
            <p className="cine-brand">HISTORIA — 1930 to 2026</p>
            <p className="cine-sub">{fallbackData.length} editions. {TOTAL_MATCHES.toLocaleString()} matches. {allPlayers.length.toLocaleString()} player records.<br />Search any player, team or year.</p>
            <div className="hero-ctas">
              <MagneticButton className="magnetic-gold" onClick={() => go('/world-cup/1930')}>Start the journey</MagneticButton>
              <MagneticButton className="magnetic-ghost" onClick={() => goSection('finals')}>View finals</MagneticButton>
            </div>
          </div>
          <div className="hero-stats">
            <div><strong><CountUp to={fallbackData.length} duration={1.8} /></strong><span>World Cups</span></div>
            <div><strong><CountUp to={TOTAL_MATCHES} duration={2.2} separator="," /></strong><span>Matches</span></div>
            <div><strong><CountUp to={allPlayers.length} duration={2.6} separator="," /></strong><span>Player records</span></div>
            <div><strong><CountUp to={titles.length || 8} duration={1.4} /></strong><span>Champion teams</span></div>
          </div>
        </header>
        </>)}

        {routePlayer && selectedPlayer && (
          <button className="back" onClick={() => history.back()}>← Back</button>
        )}
        {routePlayer && selectedPlayer && (
          <section className="panel search-results">
            <div className="player-card">
              <div className="player-head"><PlayerPhoto name={selectedPlayer.name} size="player-photo-lg" /><div>
              <h3 className="player-name"><TrueFocus sentence={selectedPlayer.name} borderColor="#f2620f" glowColor="rgba(242,98,15,.35)" animationDuration={0.6} pauseBetweenAnimations={1.2} /></h3>
              <p className="player-team"><TeamLink team={selectedPlayer.team.split(' / ')[0]} /></p></div></div>
              {playerAward.get('award') && (() => { const y=+playerAward.get('year'); const c=fallbackData.find(w=>w.year===y);
                const detail = playerAward.get('award')==='Golden Boot' && c ? `${c.topScorerGoals} goals at ${c.host} ${y}` : `at ${c?.host || ''} ${y}`;
                return <div className="award-highlight"><span>{playerAward.get('award')} · {y}</span><strong>{detail}</strong>
                  <button className="year-link" onClick={()=>go(`/world-cup/${y}`)}>Open {y} World Cup →</button></div>; })()}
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

              {(() => { const awards = fallbackData.flatMap(c=>[
                  ...(norm(c.topScorer||'').split(', ').includes(norm(selectedPlayer.name)) ? [{label: c.topScorerNote && norm(c.topScorer.split(', ')[0]) !== norm(selectedPlayer.name) ? 'Joint top scorer' : 'Golden Boot',year:c.year,detail:`${c.topScorerGoals} goals`}] : []),
                  ...(c.youngPlayer && norm(c.youngPlayer)===norm(selectedPlayer.name) ? [{label:'Young Player',year:c.year,detail:'Best young player'}] : []),
                  ...(c.playerOfTournament && norm(c.playerOfTournament)===norm(selectedPlayer.name) ? [{label:'Golden Ball',year:c.year,detail:'Player of the Tournament'}] : []),
                  ...(c.bestGoalkeeper && norm(c.bestGoalkeeper)===norm(selectedPlayer.name) ? [{label:'Golden Glove',year:c.year,detail:'Best Goalkeeper'}] : []),
                ]);
                return awards.length ? <div className="player-awards"><h4>World Cup awards</h4>
                  {awards.map(a=><button key={a.label+a.year} className="award-chip" onClick={()=>go(`/world-cup/${a.year}`)}>
                    <strong>{a.label} · {a.year}</strong><span>{a.detail}</span></button>)}</div> : null; })()}
              <div className="player-awards"><h4>His World Cups</h4>
                {selectedPlayer.years.map(y=><button key={y} className="award-chip" onClick={()=>go(`/world-cup/${y}`)}>
                  <strong>{y}</strong><span>{fallbackData.find(c=>c.year===y)?.host} · Champions: {fallbackData.find(c=>c.year===y)?.winner}</span></button>)}
              </div>
              {selectedPlayer.note && <p className="muted" style={{marginTop:10}}>{selectedPlayer.note}</p>}
              <button className="nav" style={{marginTop:14}} onClick={() => history.back()}>← Back</button>
            </div>
          </section>
        )}

        {page === 'home' && !routePlayer && !routeTeam && q && !selectedPlayer && (
          <section className="panel search-results">
            <h2>Results for "{search}"</h2>
            {suggestions.length > 0 && <p className="muted">Pick a player from the search list at the top right to see only their full record </p>}
            {foundTeams.length === 0 && filtered.length === 0 && suggestions.length === 0 &&
              <p className="muted">No player, team or World Cup found. Try Messi, Ronaldo, Brazil, 2022...</p>}
            {foundTeams.map(t => (
              <div className="player-card" key={t.team}>
                <h3><TeamLink team={t.team} /></h3>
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


        {page === 'home' && !routePlayer && !routeTeam && isHome && (<>
          <div className="section-head exact-head single-section" id="section-all"><h2>ALL WORLD CUPS</h2>
            <p className="muted">{fallbackData.length} editions · 2026 — 1930</p></div>
          <main className="grid single-grid gap-4 sm:gap-[1.4rem] grid-cols-[repeat(auto-fill,minmax(min(100%,10rem),1fr))] sm:grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] lg:grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))]">
            {[...filtered].sort((a, b) => b.year - a.year).map((w, i) => (
              <button key={w.year} style={{ animationDelay: `${i * 40}ms` }}
                className={'card' + (selected?.year === w.year ? ' active' : '')}
                onClick={() => { setTab('overview'); go(`/world-cup/${w.year}`); }}>
                <div className="card-img"><img src={IMG(imgForYear(w.year))} alt={`${w.year} FIFA World Cup official poster`} loading="lazy" />
                  <span className="card-badge">{w.year}</span></div>
                <div className="card-year">{w.year} <span className="card-host">{w.host}</span></div>
                <div className="card-winner"><TeamLink team={w.winner} /></div>
              </button>
            ))}
          </main>
        </>)}

        {page === 'home' && !routePlayer && !routeTeam && (!isHome && category === 'titles') && (
          <section className="panel single-section" id="section-titles">
            <h2><GradientText colors={['#ffd479','#f2620f','#ffd479']} animationSpeed={6}>Titles by Team</GradientText></h2>
            {titles.map((t, i) => (
              <div className="row" key={t.team}>
                <span className="rank">{i + 1}</span>
                <span className="row-main"><TeamLink team={t.team} /></span>
                <span className="stars">{'★'.repeat(t.count)}</span>
                <strong><CountUp to={t.count} duration={1.2} /></strong>
                <div className="bar"><motion.div initial={{ width: 0 }} whileInView={{ width: `${t.count / titles[0].count * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.08, ease: 'easeOut' }} /></div>
              </div>
            ))}
          </section>
        )}

        {page === 'home' && !routePlayer && !routeTeam && (!isHome && category === 'scorers') && (
          <section className="panel single-section" id="section-scorers">
            <h2><GradientText colors={['#ffd479','#f2620f','#ffd479']} animationSpeed={6}>Top Scorers — most goals in a single tournament</GradientText></h2>
            {scorers.map((w, i) => (
              <div className="row" key={w.year}>
                <span className="rank">{i + 1}</span>
                <span className="row-main"><AwardNames names={w.topScorer} award="Golden Boot" year={w.year} /></span>
                <span className="muted"><button className="year-link" onClick={() => { setTab('overview'); go(`/world-cup/${w.year}`); }}>{w.year}</button> · Champions: <TeamLink team={w.winner} /></span>
                <strong>{w.topScorerGoals} goals{w.topScorerNote ? <span className="muted"> · {w.topScorerNote.split('· ')[1]}</span> : ''}</strong>
              </div>
            ))}
          </section>
        )}

        {page === 'home' && !routePlayer && !routeTeam && (!isHome && (category === 'players' || category === 'awards')) && (
          <section className="panel single-section" id="section-players">
            <h2><GradientText colors={['#ffd479','#f2620f','#ffd479']} animationSpeed={6}>Player of the Tournament (Golden Ball)</GradientText></h2>
            <p className="muted">This award began in 1982.</p>
            {players.map(w => (
              <div className="row" key={w.year}>
                <span className="rank">{w.year}</span>
                <span className="row-main"><AwardNames names={w.playerOfTournament} award="Golden Ball" year={w.year} /></span>
                <span className="muted">Champions: <TeamLink team={w.winner} /></span>
              </div>
            ))}
          </section>
        )}

        {page === 'home' && !routePlayer && !routeTeam && (!isHome && (category === 'keepers' || category === 'awards')) && (
          <section className="panel single-section" id="section-keepers">
            <h2><GradientText colors={['#ffd479','#f2620f','#ffd479']} animationSpeed={6}>Best Goalkeepers (Golden Glove)</GradientText></h2>
            <p className="muted">This award began in 1994.</p>
            {keepers.map(w => (
              <div className="row" key={w.year}>
                <span className="rank">{w.year}</span>
                <span className="row-main"><AwardNames names={w.bestGoalkeeper} award="Golden Glove" year={w.year} /></span>
                <span className="muted">Champions: <TeamLink team={w.winner} /></span>
              </div>
            ))}
          </section>
        )}

        {page === 'home' && !routePlayer && !routeTeam && (!isHome && category === 'finals') && (
          <section className="panel single-section" id="section-finals">
            <h2><GradientText colors={['#ffd479','#f2620f','#ffd479']} animationSpeed={6}>All Finals</GradientText></h2>
            <p className="muted">1950 had no final: Uruguay beat Brazil in the decisive final-round match.</p>
            {cups.map(w => {
              const fm = finalMatchFor(w.year, w.winner, w.runnerUp);
              const openFinal = () => fm ? go(`/world-cup/${w.year}/match/${fm.id}`) : go(`/world-cup/${w.year}`);
              return (
              <div className="final-row clickable" key={w.year} role="link" tabIndex={0}
                aria-label={`${w.year} final, ${w.winner} ${w.finalScore} ${w.runnerUp}`}
                onClick={openFinal}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFinal(); } }}>
                <span className="final-year">{w.year}</span>
                <span className="final-main">
                  <MatchLine m={fm} teamA={w.winner} teamB={w.runnerUp} score={w.finalScore} />
                  <span className="row-meta">Host: {w.host}{w.year === 1950 ? ' · Decisive final-round match, not a final' : ''}</span>
                </span>
                <span className="row-chevron" aria-hidden="true">›</span>
              </div>
              );
            })}
          </section>
        )}

        {page === 'home' && !routePlayer && !routeTeam && (!isHome && category === 'teams') && (
          <section className="panel teams-panel single-section" id="section-teams">
            <h2><GradientText colors={['#ffd479','#f2620f','#ffd479']} animationSpeed={6}>Teams — every nation that has played at a World Cup</GradientText></h2>
            <p className="muted">{ALL_TEAMS.length} team entries including historical states — 84 nations under the successor convention (Russia including the Soviet Union, Czech Republic including Czechoslovakia, Serbia including Yugoslavia and Serbia and Montenegro, DR Congo including Zaire) — 1930 to 2026. Open any team for its full written and statistical history.</p>
            <div className="teams-controls">
              <input className="search teams-search" placeholder="Search teams... e.g. Brazil, Iceland, Yugoslavia"
                value={teamQuery} onChange={e=>setTeamQuery(e.target.value)} />
              <div className="teams-sort" role="group" aria-label="Sort teams">
                {[['titles','Most titles'],['editions','Most editions'],['name','A to Z']].map(([id,label])=>(
                  <button key={id} className={teamSort===id?'tab active':'tab'} onClick={()=>setTeamSort(id)}>{label}</button>))}
              </div>
            </div>
            <div className="teams-grid">
              {teamRows.map(st=>(
                <button key={st.t} className="team-card" onClick={()=>goTeam(st.t)}>
                  <span className="team-card-head"><Flag team={st.t} /><strong>{st.t}</strong>
                    {st.titles>0 && <span className="stars">{'★'.repeat(st.titles)}</span>}</span>
                  <span className="team-card-meta">{st.editions} edition{st.editions===1?'':'s'} · {st.firstYear}–{st.lastYear}</span>
                  <span className="team-card-best">Best: {st.best}</span>
                </button>))}
            </div>
            {teamRows.length===0 && <p className="muted">No team found. Try another name.</p>}
          </section>
        )}

        {page === 'detail' && routeMatchId == null && selected && (
          <div className="detail-page">
            <button className="back" onClick={() => history.back()}>← Back</button>
            <div className="dp-hero">
              <img className="dp-img" src={IMG(imgForYear(selected.year))} alt="" />
              <div className="detail-year">{selected.year}</div>
              <div>
                <h2><TeamLink team={selected.winner} /></h2>
                <p className="muted">FIFA World Cup {selected.year} · Host: {selected.host}</p>
                <p className="dp-final">{selected.year === 1950 ? 'Decisive final-round match' : 'Final'}: <TeamLink team={selected.winner} /> {selected.finalScore} <TeamLink team={selected.runnerUp} /></p>
              </div>
            </div>
            <div className="tabs detail-tabs" role="tablist" aria-label="World Cup detail">
              {[['overview','Overview'],['matches','Matches'],['players','Players & Awards'],['final',selected.year === 1950 ? 'Decisive Match' : 'Final']].map(([id,label]) => (
                <button key={id} type="button" role="tab" aria-selected={tab === id}
                  className={tab === id ? 'tab detail-tab active' : 'tab detail-tab'} onClick={() => setTab(id)}>
                  {tab === id && (
                    <motion.span className="detail-tab-pill" layoutId="historia-detail-tab-pill" layout="position" aria-hidden="true"
                      transition={reduceMotion ? { duration: 0 } : { type: 'tween', duration: 0.52, ease: [0.65, 0, 0.35, 1] }} />
                  )}
                  <span className="detail-tab-label">{label}</span>
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait"><motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.32, ease: 'easeOut' }}>
            {tab === 'overview' && (<>
              {selected.summary && <p className="dp-summary">{selected.summary}</p>}
              <div className="facts">
                <div className="fact"><span>Champions</span><strong><TeamLink team={selected.winner} /></strong><em>{selected.year}</em></div>
                <div className="fact"><span>Runner-up</span><strong><TeamLink team={selected.runnerUp} /></strong><em>Final {selected.finalScore}</em></div>
                <div className="fact"><span>Host</span><strong>{selected.host}</strong><em>FIFA World Cup</em></div>
                <div className="fact"><span>Top Scorer</span><strong><AwardNames names={selected.topScorer} award="Golden Boot" year={selected.year} /></strong><em>{selected.topScorerNote || `${selected.topScorerGoals} goals`}</em></div>
                {selected.thirdPlace && <div className="fact"><span>Third place</span><strong><TeamLink team={selected.thirdPlace} /></strong><em>{selected.thirdPlaceScore}</em></div>}
              </div>
            </>)}

            {tab === 'matches' && (
              <section className="panel">
                <h2>All matches — {selected.year}</h2>
                <p className="muted">{(matchesData[selected.year] || []).filter(m => !m.walkover).length} matches played. Open any match for goal scorers with minutes, venue and date.</p>
                {(matchesData[selected.year] || []).map((m, mi) => (
                  <motion.div className="match-row clickable" key={m.id} role="link" tabIndex={0}
                    aria-label={`${m.team1} ${scoreText(m)} ${m.team2}`}
                    initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.45, delay: Math.min(mi % 8, 7) * 0.05, ease: 'easeOut' }}
                    whileHover={{ x: 4 }} whileTap={{ scale: 0.995 }}
                    onClick={() => go(`/world-cup/${selected.year}/match/${m.id}`)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(`/world-cup/${selected.year}/match/${m.id}`); } }}>
                    <span className="match-date">{m.date ? m.date.slice(5) : ''}</span>
                    <span className="match-main">
                      <MatchLine m={m} />
                      <span className="row-meta">{m.walkover ? 'Walkover — Austria withdrew, match not played and not counted' : `${m.group || m.round}${m.ground ? ` · ${m.ground}` : ''}`}</span>
                      {sortedGoals(m).length > 0 &&
                        <span className="match-goals">
                          {sortedGoals(m).map(g=>`${g.name} ${g.minute}'${g.penalty ? ' (pen)' : ''}${g.owngoal ? ' (OG)' : ''}`).join(' · ')}
                        </span>}
                    </span>
                    <span className="row-chevron" aria-hidden="true">›</span>
                  </motion.div>
                ))}
              </section>
            )}
            {tab === 'players' && (
              <div className="facts">
                <div className="fact"><span>Golden Boot</span><strong><AwardNames names={selected.topScorer} award="Golden Boot" year={selected.year} /></strong><em>{selected.topScorerNote || `${selected.topScorerGoals} goals`}</em></div>
                <div className="fact"><span>Golden Ball</span><strong>{selected.playerOfTournament ? <AwardNames names={selected.playerOfTournament} award="Golden Ball" year={selected.year} /> : 'Award did not exist yet'}</strong><em>Player of the Tournament</em></div>
                <div className="fact"><span>Golden Glove</span><strong>{selected.bestGoalkeeper ? <AwardNames names={selected.bestGoalkeeper} award="Golden Glove" year={selected.year} /> : 'Award did not exist yet'}</strong><em>Best Goalkeeper</em></div>
                {selected.youngPlayer && <div className="fact"><span>Young Player</span><strong><AwardNames names={selected.youngPlayer} award="Young Player" year={selected.year} /></strong><em>Best young player</em></div>}
              </div>
            )}
            {tab === 'final' && (() => {
              const fm = finalMatchFor(selected.year, selected.winner, selected.runnerUp);
              return (<div className="final-tab">
                <div className="final-box">
                  <div className="final-team"><strong><TeamLink team={fm ? fm.team1 : selected.winner} /></strong></div>
                  <div className="final-score">{fm ? scoreText(fm) : selected.finalScore}</div>
                  <div className="final-team"><strong><TeamLink team={fm ? fm.team2 : selected.runnerUp} /></strong></div>
                  <p className="muted">Host: {selected.host} · {selected.year}{fm?.date ? ` · ${fm.date}` : ''}{fm?.ground ? ` · ${fm.ground}` : ''}</p>
                </div>
                {fm && (
                  <section className="panel final-timeline">
                    <h2>Goal scorers</h2>
                    <GoalTimeline m={fm} />
                    <button className="back final-open" onClick={() => go(`/world-cup/${selected.year}/match/${fm.id}`)}>Open full match detail →</button>
                  </section>
                )}
              </div>);
            })()}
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
                  <h2><TeamLink team={m.team1} /> vs <TeamLink team={m.team2} /></h2>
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
                    <span className="goal-teams-left"><TeamLink team={m.team1} /></span>
                    <span className="goal-teams-right"><TeamLink team={m.team2} /></span>
                  </div>
                  <ol className="goal-timeline">
                    {goals.map((g, i) => (
                      <li className={`goal-item goal-side-${g.side}`} key={i}>
                        <span className="goal-cell goal-cell-left">
                          {g.side === 1 && (<>
                            <span className="goal-name"><PlayerLink name={g.name} />{g.penalty ? ' (penalty)' : ''}{g.owngoal ? ' (own goal)' : ''}</span>
                            <span className="goal-minute">{g.minute}'</span>
                          </>)}
                        </span>
                        <span className="goal-dot" aria-hidden="true" />
                        <span className="goal-cell goal-cell-right">
                          {g.side === 2 && (<>
                            <span className="goal-minute">{g.minute}'</span>
                            <span className="goal-name"><PlayerLink name={g.name} />{g.penalty ? ' (penalty)' : ''}{g.owngoal ? ' (own goal)' : ''}</span>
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


        {page === 'team' && routeTeam && (() => {
          const st = teamStats(routeTeam, cups.length ? cups : fallbackData);
          const champYears = st.titles.map(t=>t.year);
          return (
          <div className="detail-page team-page">
            <button className="back" onClick={() => history.back()}>← Back</button>
            <div className="dp-hero team-hero">
              <div>
                <p className="hero-kicker">Team History · FIFA World Cup</p>
                <h2><Flag team={routeTeam} /> {routeTeam}</h2>
                <p className="muted">{st.editions.length} World Cup{st.editions.length===1?'':'s'} · {st.firstYear} — {st.lastYear} · Best finish: {st.best}</p>
                {st.titles.length>0 && <p className="stars" aria-label={`${st.titles.length} titles`}>{'★'.repeat(st.titles.length)}</p>}
              </div>
              {champYears.length>0 && <img className="dp-img team-champ-img" src={IMG(`champions/${champYears[champYears.length-1]}`)} alt={`${routeTeam}, champions ${champYears[champYears.length-1]}`} />}
            </div>
            <div className="facts">
              <div className="fact"><span>Titles</span><strong>{st.titles.length}</strong><em>{champYears.join(', ') || 'No titles yet'}</em></div>
              <div className="fact"><span>Finals</span><strong>{st.finals.length}</strong><em>{st.finals.map(f=>f.year).join(', ') || '—'}</em></div>
              <div className="fact"><span>Matches</span><strong>{st.P}</strong><em>{st.W} won · {st.D} drawn · {st.L} lost</em></div>
              <div className="fact"><span>Goals</span><strong>{st.GF} scored</strong><em>{st.GA} conceded · {st.GF-st.GA>=0?'+':''}{st.GF-st.GA} difference</em></div>
              <div className="fact"><span>Win rate</span><strong>{st.P?Math.round(st.W/st.P*100):0}%</strong><em>{st.editions.length} editions played</em></div>
              <div className="fact"><span>Best finish</span><strong>{st.best}</strong></div>
            </div>
            {(() => { const h = teamHistories[routeTeam] || teamHistories[routeTeam==='West Germany'?'Germany':routeTeam];
              const era = eraStats(st); if (!h) return null; return (<>
              <section className="panel team-story"><h2>The story of {routeTeam}</h2>
                {h.story.map((p,i)=><p key={i}>{p}</p>)}
              </section>
              <div className="team-cols">
                <section className="panel era-peak"><h2>Peak era</h2>
                  <p className="era-years">{era.peak.from}{era.peak.to!==era.peak.from?` — ${era.peak.to}`:''}</p>
                  <p>{h.peak}</p><p className="muted">{era.peak.label}</p>
                </section>
                <section className="panel era-down"><h2>Downfall and hard years</h2>
                  {h.downfall ? <p>{h.downfall}</p> : <p>No long decline in the record.</p>}
                  {era.gap.years>0 && <p className="muted">Longest absence: {era.gap.years} tournament{era.gap.years===1?'':'s'} missed ({era.gap.from}–{era.gap.to}).</p>}
                </section>
              </div></>); })()}
            {champYears.length>1 && <section className="panel"><h2>Championship years</h2>
              <div className="champ-strip">{champYears.map(y=>(
                <button key={y} className="champ-card" onClick={()=>go(`/world-cup/${y}`)}>
                  <img src={IMG(`champions/${y}`)} alt={`${routeTeam} champions ${y}`} loading="lazy" /><span>{y}</span></button>))}
              </div></section>}
            <section className="panel"><h2>Year by year</h2>
              {st.editions.map(e=>(
                <button className="row clickable" key={e.year} onClick={()=>go(`/world-cup/${e.year}`)}>
                  <span className="rank">{e.year}</span>
                  <span className="row-main"><strong>{e.finish}</strong><span className="muted">Host: {e.host}</span></span>
                  <span className="muted">{e.P} played · {e.W}W {e.D}D {e.L}L</span>
                  <strong>{e.GF}–{e.GA} goals</strong>
                </button>))}
            </section>
            <div className="team-cols">
              <section className="panel"><h2>Top scorers</h2>
                {st.topScorers.map((t,i)=>(
                  <div className="row" key={t.name}><span className="rank">{i+1}</span>
                    <span className="row-main award-name"><PlayerPhoto name={t.name} /><PlayerLink name={t.name} /></span><strong>{t.goals} goals</strong></div>))}
                {st.topScorers.length===0 && <p className="muted">No goals recorded.</p>}
              </section>
              <section className="panel"><h2>Biggest wins</h2>
                {st.biggestWins.map((w,i)=>(
                  <div className="row" key={i}><span className="rank">{w.year}</span>
                    <span className="row-main">{routeTeam} {w.gf}–{w.ga} <TeamLink team={w.opp} /></span>
                    <span className="muted">{w.round}</span></div>))}
                {st.biggestWins.length===0 && <p className="muted">No wins recorded.</p>}
              </section>
            </div>
            <section className="panel"><h2>Most frequent opponents</h2>
              {st.rivals.map(r=>(
                <div className="row" key={r.opp}><span className="row-main"><TeamLink team={r.opp} /></span>
                  <span className="muted">{r.P} meetings</span><strong>{r.W}W {r.D}D {r.L}L</strong>
                  <span className="muted">{r.GF}–{r.GA} goals</span></div>))}
            </section>
            <button className="back" onClick={() => history.back()}>← Back</button>
          </div>); })()}

        <footer className="site-footer w-full">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-logo">Historia</div>
              <p>Every World Cup. Every Legend. One History. The complete archive of the FIFA World Cup, from Uruguay 1930 to USA, Canada and Mexico 2026.</p>
              <div className="made-by">Made by <strong>Saeed</strong></div>
            </div>
            <nav className="footer-col" aria-label="Explore">
              <h3>Explore</h3>
              {CATEGORIES.map(c => (
                <button key={c.id} className="footer-link" onClick={() => goSection(c.id)}>{c.label}</button>
              ))}
            </nav>
            <div className="footer-col">
              <h3>The Archive</h3>
              <div className="footer-stat"><strong>{fallbackData.length}</strong><span>World Cup editions</span></div>
              <div className="footer-stat"><strong>{TOTAL_MATCHES.toLocaleString()}</strong><span>Matches played</span></div>
              <div className="footer-stat"><strong>{allPlayers.length.toLocaleString()}</strong><span>Player records in archive</span></div>
              <div className="footer-stat"><strong>1930 — 2026</strong><span>Years covered</span></div>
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
            <span>Football History Archive · 1930 — 2026</span>
          </div>
          <div className="giant-wordmark" aria-hidden="true">{"HISTORIA".split("").map((ch,i)=><span key={i} style={{animationDelay:`${i*60}ms`}}>{ch}</span>)}</div>
        </footer>
      </div>
    </div>
  );
}
