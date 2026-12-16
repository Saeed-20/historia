const express = require('express');
const cors = require('cors');
const worldCups = require('./data');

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
  worldCups.forEach(w => { titles[w.winner] = (titles[w.winner] || 0) + 1; });
  res.json(Object.entries(titles).map(([team, count]) => ({ team, count }))
    .sort((a, b) => b.count - a.count));
});

app.get('/', (req, res) => res.json({ name: 'Historia API', endpoints: ['/api/world-cups', '/api/world-cups/:year', '/api/stats/titles'] }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Historia backend running on http://localhost:${PORT}`));
