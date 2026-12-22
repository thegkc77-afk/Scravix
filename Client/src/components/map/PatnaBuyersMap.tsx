import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { BuyerProfile } from '../../types';

interface PatnaBuyersMapProps {
  buyers: BuyerProfile[];
  center: [number, number];
  highlightedBuyerId?: string | null;
  onSelectBuyer?: (buyerId: string) => void;
}

export const PatnaBuyersMap: React.FC<PatnaBuyersMapProps> = ({
  buyers,
  center,
  highlightedBuyerId,
  onSelectBuyer,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom: 13,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setView(center, 13, { animate: true });
    }
  }, [center]);

  useEffect(() => {
    const layer = markersRef.current;
    if (!layer) return;
    layer.clearLayers();

    buyers.forEach((buyer) => {
      const isHighlighted = buyer.id === highlightedBuyerId;
      const icon = L.divIcon({
        className: 'custom-scravix-pin',
        html: `<div style="background:${isHighlighted ? '#DCFCE7' : '#16A34A'};color:${
          isHighlighted ? '#14532D' : '#FFFFFF'
        };padding:5px 10px;border-radius:12px;font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:700;border:2px solid #FFFFFF;box-shadow:0 4px 12px rgba(17,24,39,0.16);white-space:nowrap;">${
          buyer.buyerType
        } • ${buyer.distanceKm} km</div>`,
        iconSize: [120, 30],
        iconAnchor: [60, 15],
      });

      const marker = L.marker(buyer.coordinates, { icon }).addTo(layer);
      marker.bindPopup(
        `<div style="padding:12px 14px;min-width:200px;font-family:'Plus Jakarta Sans',sans-serif;">
          <div style="font-weight:700;font-size:14px;color:#111827;margin-bottom:4px;">${buyer.businessName}</div>
          <div style="font-size:12px;color:#64748B;margin-bottom:6px;">${buyer.locality} • ${buyer.verificationStatus}</div>
          <div style="font-size:12px;color:#16A34A;font-weight:600;">Capacity: ${buyer.minQtyKg}–${buyer.maxQtyKg} kg</div>
        </div>`
      );
      marker.on('click', () => {
        onSelectBuyer?.(buyer.id);
      });
    });
  }, [buyers, highlightedBuyerId, onSelectBuyer]);

  return (
    <div className="scravix-map-container w-full h-full min-h-[380px] rounded-[16px] overflow-hidden border border-[#E2E8F0]">
      <div ref={containerRef} className="w-full h-full min-h-[380px]" />
    </div>
  );
};
