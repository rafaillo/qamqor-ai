'use client';

import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

type MapInnerProps = {
  markers: { id: string; name: string; lat: number; lon: number; description?: string }[];
};

const icon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

export default function MapInner({ markers }: MapInnerProps) {
  const center = markers.length > 0 ? [markers[0].lat, markers[0].lon] : [43.238949, 76.889709];

  return (
    <MapContainer center={center as [number, number]} zoom={markers.length > 0 ? 6 : 4} scrollWheelZoom={false} className="h-72 w-full rounded-xl">
      <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {markers.map((marker) => (
        <Marker key={marker.id} position={[marker.lat, marker.lon]} icon={icon}>
          <Popup>
            <strong>{marker.name}</strong>
            <p className="text-xs">{marker.description}</p>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
