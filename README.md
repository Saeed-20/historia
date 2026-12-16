# Historia

Past FIFA World Cup winners with top scorers, player of the tournament and best goalkeeper for every tournament from 1930 to 2022.

- **Backend:** Node.js + Express REST API (`backend/`)
- **Frontend:** React + Vite (`frontend/`)
- The frontend calls the backend API (`/api/world-cups`, `/api/stats/titles`). In development Vite proxies `/api` to the backend on port 5000, and the backend enables CORS.

## Run it

Terminal 1 (backend):

```bash
cd backend
npm install
npm start
```

Terminal 2 (frontend):

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## API

- `GET /api/world-cups` — all World Cups. Optional filters: `?winner=Brazil`, `?search=Messi`
- `GET /api/world-cups/:year` — one World Cup, e.g. `/api/world-cups/2022`
- `GET /api/stats/titles` — titles won per team
