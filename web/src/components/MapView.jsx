import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const busIcon = (color = 'blue') => new L.DivIcon({
  html: `<div style="background:${color};width:18px;height:18px;border-radius:50%;border:2px solid white"></div>`,
  className: ''
});

export default function MapView({ buses = [], roads = {} }) {
  const center = [47.4979, 19.0402];
  return (
    <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {buses.map(bus => {
        const color = bus.status === 'delayed' ? '#d9534f' : '#28a745';
        const pos = bus.lat && bus.lng ? [bus.lat, bus.lng] : center;
        return (
          <Marker key={bus.id} position={pos} icon={busIcon(color)}>
            <Popup>
              <div>
                <strong>{bus.id}</strong><br/>
                Útvonal: {bus.route}<br/>
                Késés: {bus.delayMin} perc<br/>
              </div>
            </Popup>
          </Marker>
        );
      })}
      {/* roads lezárásokat itt lehetne overlay-el megjeleníteni */}
    </MapContainer>
  );
}
