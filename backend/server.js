const express = require('express');
const cors = require('cors');
const worldCups = require('./data');
const players = require('./allPlayers.json'); // World Cup player records, 1930-2026
const matchesData = require('./matches.json');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const app = express();
app.use(cors());            // frontend (React) ko allow karo
app.use(express.json());

// Saare World Cups
app.get('/api/world-cups', (req, res) => {
  let result = worldCups;
  const { winner, search } = req.query;
  if (winner) result = result.filter(w => w.winner.toLowerCase() === winner.toLowerCase());
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(w => JSON.stringify(w).toLowerCase().includes(q));
  }
  res.json(result);
});

// Ek saal ka World Cup, misal /api/world-cups/2022
app.get('/api/world-cups/:year', (req, res) => {
  const wc = worldCups.find(w => w.year === Number(req.params.year));
  if (!wc) return res.status(404).json({ error: 'World Cup not found' });
  res.json(wc);
});

// Stats: kis mulk ne kitni dafa jeeta
app.get('/api/stats/titles', (req, res) => {
  const titles = {};
  worldCups.forEach(w => { const k = w.winner === 'West Germany' ? 'Germany' : w.winner; titles[k] = (titles[k] || 0) + 1; });
  res.json(Object.entries(titles).map(([team, count]) => ({ team, count }))
    .sort((a, b) => b.count - a.count));
});

// Players: /api/players?q=messi&limit=8 for autocomplete, no q returns the count
app.get('/api/players', (req, res) => {
  const q = norm(req.query.q || '');
  if (!q) return res.json({ count: players.length });
  const limit = Math.min(Number(req.query.limit) || 8, 50);
  res.json(players.filter(p => norm(p.name).includes(q))
    .sort((a, b) => (norm(a.name).startsWith(q) ? 0 : 1) - (norm(b.name).startsWith(q) ? 0 : 1) || b.goals - a.goals)
    .slice(0, limit));
});

// Search players, teams and World Cups
app.get('/api/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  if (!q) return res.json({ players: [], teams: [], worldCups: [] });
  const foundPlayers = players.filter(p => norm(p.name).includes(norm(q))).slice(0, 8);
  const teamNames = [...new Set(worldCups.flatMap(w => [w.winner, w.runnerUp]))]
    .filter(t => t.toLowerCase().includes(q));
  const teams = teamNames.map(team => ({
    team,
    titles: worldCups.filter(w => w.winner === team).length,
    finals: worldCups.filter(w => w.winner === team || w.runnerUp === team).length,
    runnerUps: worldCups.filter(w => w.runnerUp === team).length,
    winningYears: worldCups.filter(w => w.winner === team).map(w => w.year),
    finalYears: worldCups.filter(w => w.winner === team || w.runnerUp === team).map(w => w.year),
  }));
  const foundCups = worldCups.filter(w => JSON.stringify(w).toLowerCase().includes(q));
  res.json({ players: foundPlayers, teams, worldCups: foundCups });
});

app.get('/api/world-cups/:year/matches', (req, res) => {
  const list = matchesData[req.params.year];
  if (!list) return res.status(404).json({ error: 'World Cup not found' });
  res.json(list);
});
app.get('/api/world-cups/:year/matches/:id', (req, res) => {
  const m = (matchesData[req.params.year] || []).find(x => x.id === Number(req.params.id));
  if (!m) return res.status(404).json({ error: 'Match not found' });
  res.json(m);
});

app.get('/', (req, res) => res.json({ name: 'Historia API', endpoints: ['/api/world-cups', '/api/world-cups/:year', '/api/stats/titles', '/api/players?q=', '/api/search?q='] }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Historia backend running on http://localhost:${PORT}`));
