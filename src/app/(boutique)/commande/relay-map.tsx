"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { RelayPoint } from "@/lib/shipping/provider";

/** Recentre la carte sur les points trouvés. */
function FitBounds({ points }: { points: RelayPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length) map.fitBounds(points.map((p) => [p.latitude, p.longitude]), { padding: [24, 24], maxZoom: 15 });
  }, [map, points]);
  return null;
}

/** Carte des points relais (OpenStreetMap). Un clic sur un point le sélectionne. */
export default function RelayMap({ points, selectedId, onSelect }: { points: RelayPoint[]; selectedId: string | null; onSelect: (id: string) => void }) {
  const center: [number, number] = points.length ? [points[0].latitude, points[0].longitude] : [46.6, 2.4];
  return (
    <MapContainer center={center} zoom={13} scrollWheelZoom={false} className="h-64 w-full rounded-xl sm:h-80" attributionControl>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds points={points} />
      {points.map((p) => {
        const selected = p.id === selectedId;
        return (
          <CircleMarker
            key={p.id}
            center={[p.latitude, p.longitude]}
            radius={selected ? 11 : 8}
            pathOptions={{ color: "#fffdfa", weight: 2, fillColor: selected ? "#3b302a" : "#a8594d", fillOpacity: 1 }}
            eventHandlers={{ click: () => onSelect(p.id) }}
          >
            <Tooltip>{p.name}</Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
