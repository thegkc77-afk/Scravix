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
        html: `<div style="background:${isHighlighted ? '#C8E876' : '#174D39'};color:${
          isHighlighted ? '#15231B' : '#FFFFFF'
        };padding:5px 10px;border-radius:8px;font-family:Inter,sans-serif;font-size:11px;font-weight:700;border:2px solid #FFFFFF;box-shadow:0 3px 10px rgba(0,0,0,0.2);white-space:nowrap;">${
          buyer.buyerType === 'Wholesale Dealer'
            ? 'Wholesale'
            : buyer.buyerType === 'Kabadiwala'
            ? 'Kabadiwala'
            : buyer.buyerType
        } • ${buyer.distanceKm} km</div>`,
        iconSize: [110, 30],
        iconAnchor: [55, 15],
      });

      const marker = L.marker(buyer.coordinates, { icon }).addTo(layer);
      marker.bindPopup(
        `<div style="padding:10px 12px;min-width:190px;font-family:Inter,sans-serif;">
          <div style="font-weight:700;font-size:13px;color:#15231B;margin-bottom:3px;">${buyer.businessName}</div>
          <div style="font-size:11px;color:#647067;margin-bottom:6px;">${buyer.locality} • ★ ${buyer.rating}</div>
          <div style="font-size:11px;color:#174D39;font-weight:600;">${buyer.minQtyKg}–${buyer.maxQtyKg}+ kg</div>
        </div>`
      );
      marker.on('click', () => {
        onSelectBuyer?.(buyer.id);
      });
    });
  }, [buyers, highlightedBuyerId, onSelectBuyer]);

  return (
    <div className="scravix-map-container w-full h-full min-h-[380px] rounded-[12px] overflow-hidden border border-[#DFE5DE]">
      <div ref={containerRef} className="w-full h-full min-h-[380px]" />
    </div>
  );
};
