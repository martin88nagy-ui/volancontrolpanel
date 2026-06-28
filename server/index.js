const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { nanoid } = require('nanoid');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

/*
  Egyszerű in-memory modell prototípushoz:
  - routes: előre definiált útvonalak pontokkal
  - buses: minden busz egy route-on halad index alapján
  - roads: lezárások listája
*/
const routes = {
  r1: [
    [47.4979, 19.0402],
    [47.4990, 19.0450],
    [47.5000, 19.0500],
    [47.5020, 19.0550]
  ],
  r2: [
    [47.4900, 19.0300],
    [47.4920, 19.0350],
    [47.4950, 19.0380],
    [47.4979, 19.0402]
  ]
};

let roads = {}; // { roadId: {closed: bool, msg: string} }

let buses = [
  { id: 'B-' + nanoid(6), route: 'r1', idx: 0, delayMin: 0, status: 'ok' },
  { id: 'B-' + nanoid(6), route: 'r2', idx: 0, delayMin: 0, status: 'ok' },
  { id: 'B-' + nanoid(6), route: 'r1', idx: 2, delayMin: 5, status: 'delayed' }
];

function advanceBuses() {
  for (const b of buses) {
    const r = routes[b.route];
    if (!r) continue;
    // random delay adjustments for demo
    if (Math.random() < 0.05) {
      b.delayMin = Math.max(0, b.delayMin + (Math.random() < 0.5 ? 1 : -1));
    }
    b.status = b.delayMin > 3 ? 'delayed' : 'ok';
    // move forward slowly
    b.idx = (b.idx + 1) % r.length;
    b.lat = r[b.idx][0];
    b.lng = r[b.idx][1];
  }
}

// emit initial and periodic updates
setInterval(() => {
  advanceBuses();
  io.emit('buses:update', buses);
}, 2000);

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);
  // send current state
  socket.emit('buses:update', buses);
  socket.emit('roads:update', roads);

  socket.on('dashboard:sendMessageToBus', ({ busId, text }) => {
    console.log('Message to', busId, text);
    // broadcast to bus (in real: send to vehicle modem)
    io.emit('bus:message', { busId, text, ts: Date.now() });
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

// REST API for road changes & stats
app.get('/api/buses', (req, res) => res.json(buses));
app.post('/api/roads/:roadId/close', (req, res) => {
  const roadId = req.params.roadId;
  const { closed, reason } = req.body;
  roads[roadId] = { closed: !!closed, reason: reason || '' };
  io.emit('roads:update', roads);
  res.json({ ok: true, roads });
});
app.post('/api/buses/:id/message', (req, res) => {
  const busId = req.params.id;
  const { text } = req.body;
  io.emit('bus:message', { busId, text, ts: Date.now() });
  res.json({ ok: true });
});
app.get('/api/stats', (req, res) => {
  const total = buses.length;
  const delayed = buses.filter(b => b.status === 'delayed').length;
  const avgDelay = Math.round((buses.reduce((s,b)=>s+b.delayMin,0) / total) * 10) / 10;
  res.json({ total, delayed, avgDelay });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Backend fut a http://localhost:${PORT}`);
});
