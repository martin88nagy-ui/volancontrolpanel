import React, { useEffect, useState } from 'react';

export default function ControlPanel({ buses = [], socket, roads = {} }) {
  const [stats, setStats] = useState({ total:0, delayed:0, avgDelay:0 });

  useEffect(() => {
    fetch('/api/stats').then(r=>r.json()).then(setStats).catch(()=>{});
    const t = setInterval(()=> fetch('/api/stats').then(r=>r.json()).then(setStats).catch(()=>{}), 5000);
    return ()=>clearInterval(t);
  }, []);

  const sendMessage = (busId) => {
    const text = prompt(`Üzenet küldése ${busId}-nak (magyar):`);
    if (!text) return;
    fetch(`/api/buses/${busId}/message`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ text }) })
      .then(()=> alert('Üzenet elküldve!'))
      .catch(()=> alert('Hiba az üzenetküldéskor'));
  };

  const toggleRoad = (roadId) => {
    const closed = !(roads[roadId] && roads[roadId].closed);
    const reason = closed ? prompt('Indok (rövid):','baleset') : '';
    fetch(`/api/roads/${roadId}/close`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ closed, reason }) })
      .then(()=> alert(`Út ${closed ? 'lezárva' : 'megnyitva'}`))
      .catch(()=> alert('Hiba'));
  };

  return (
    <div>
      <h2>Közlekedési Irányítóközpont</h2>
      <section>
        <h3>Statisztika</h3>
        <div>Összes járat: {stats.total}</div>
        <div>Késésben: <strong className="delayed">{stats.delayed}</strong></div>
        <div>Átlag késés: {stats.avgDelay} perc</div>
      </section>

      <section>
        <h3>Járatok</h3>
        {buses.map(b => (
          <div key={b.id} className="bus-row">
            <div>
              <div><strong>{b.id}</strong> ({b.route})</div>
              <div className={b.status === 'delayed' ? 'delayed' : ''}>{b.delayMin} perc</div>
            </div>
            <div>
              <button onClick={()=>sendMessage(b.id)}>Üzenet</button>
            </div>
          </div>
        ))}
      </section>

      <section>
        <h3>Útlezárások</h3>
        <div>
          <div>
            <strong>r1</strong> - állapot: {roads.r1 && roads.r1.closed ? 'lezárva' : 'nyitva'}
            <button onClick={()=>toggleRoad('r1')}>{roads.r1 && roads.r1.closed ? 'Megnyit' : 'Lezár'}</button>
          </div>
          <div>
            <strong>r2</strong> - állapot: {roads.r2 && roads.r2.closed ? 'lezárva' : 'nyitva'}
            <button onClick={()=>toggleRoad('r2')}>{roads.r2 && roads.r2.closed ? 'Megnyit' : 'Lezár'}</button>
          </div>
        </div>
      </section>
    </div>
  );
}
