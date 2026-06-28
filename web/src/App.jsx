import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import MapView from './components/MapView';
import ControlPanel from './components/ControlPanel';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

export default function App() {
  const [socket, setSocket] = useState(null);
  const [buses, setBuses] = useState([]);
  const [roads, setRoads] = useState({});

  useEffect(() => {
    const s = io(SOCKET_URL);
    setSocket(s);
    s.on('buses:update', (data) => setBuses(data));
    s.on('roads:update', (data) => setRoads(data));
    s.on('bus:message', (m) => {
      // értesítés a diszpécsernek (itt csak console)
      console.log('Üzenet a busznak:', m);
      alert(`Üzenet elküldve ${m.busId}: ${m.text}`);
    });
    return () => s.disconnect();
  }, []);

  return (
    <div className="app">
      <div className="map">
        <MapView buses={buses} roads={roads} />
      </div>
      <div className="panel">
        <ControlPanel buses={buses} socket={socket} roads={roads} />
      </div>
    </div>
  );
}
