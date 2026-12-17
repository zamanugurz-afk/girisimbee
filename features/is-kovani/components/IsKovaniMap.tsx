'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import 'leaflet/dist/leaflet.css';

export interface IsKovaniMapPin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  urgent: boolean;
  mine: boolean;
}

interface IsKovaniMapProps {
  centerLat: number;
  centerLng: number;
  zoom: number;
  radiusMeters: number;
  pins: IsKovaniMapPin[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  pickMode?: boolean;
  pickedPoint?: { lat: number; lng: number } | null;
  onPick?: (lat: number, lng: number) => void;
  className?: string;
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

function createHexIcon(L: any, pin: IsKovaniMapPin, selected: boolean) {
  const size = selected ? 46 : 38;
  const bg = selected ? '#059669' : pin.urgent ? '#ef4444' : '#f59e0b';
  const labelColor = pin.urgent && !selected ? '#ef4444' : '#0f172a';
  const html = `
    <div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-6px)">
      <div style="width:${size}px;height:${size}px;background:${bg};clip-path:polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%);display:flex;align-items:center;justify-content:center;font-size:${selected ? 20 : 16}px;box-shadow:0 4px 12px rgba(0,0,0,.25)">${pin.mine ? '🐝' : '🔧'}</div>
      <div style="margin-top:3px;padding:2px 7px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.18);font:800 10.5px system-ui,sans-serif;color:${labelColor};white-space:nowrap;max-width:170px;overflow:hidden;text-overflow:ellipsis">${escapeHtml(pin.label)}</div>
    </div>`;
  return L.divIcon({
    html,
    className: 'is-kovani-pin',
    iconSize: [size, size + 22],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function IsKovaniMap({
  centerLat,
  centerLng,
  zoom,
  radiusMeters,
  pins,
  selectedId,
  onSelect,
  pickMode = false,
  pickedPoint = null,
  onPick,
  className,
}: IsKovaniMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const markersRef = useRef<any>(null);
  const circleRef = useRef<any>(null);
  const pickMarkerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;
  const pickModeRef = useRef(pickMode);
  pickModeRef.current = pickMode;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;
    let mounted = true;
    let resizeObserver: ResizeObserver | null = null;

    (async () => {
      const L = (await import('leaflet')).default;
      if (!mounted || !container) return;
      LRef.current = L;
      if ((container as any)._leaflet_id) delete (container as any)._leaflet_id;

      const map = L.map(container, {
        center: [centerLat, centerLng],
        zoom,
        zoomControl: false,
        scrollWheelZoom: false,
      });
      L.control.zoom({ position: 'bottomright' }).addTo(map);
      L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&hl=tr&x={x}&y={y}&z={z}', {
        attribution: '&copy; Google Haritalar ve Girişimbee İş Kovanı',
        maxZoom: 20,
        subdomains: ['0', '1', '2', '3'],
      }).addTo(map);

      markersRef.current = L.layerGroup().addTo(map);
      circleRef.current = L.circle([centerLat, centerLng], {
        radius: radiusMeters,
        color: '#f59e0b',
        fillColor: '#f59e0b',
        fillOpacity: 0.06,
        weight: 2,
        dashArray: '6, 6',
        interactive: false,
      }).addTo(map);

      map.on('click', (e: any) => {
        map.scrollWheelZoom.enable();
        const target = e.originalEvent?.target as HTMLElement | null;
        if (target?.closest('.is-kovani-pin')) return;
        if (pickModeRef.current && onPickRef.current) {
          onPickRef.current(e.latlng.lat, e.latlng.lng);
          return;
        }
        onSelectRef.current(null);
      });
      container.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => map.invalidateSize());
        resizeObserver.observe(container);
      }
      mapRef.current = map;
      setReady(true);
    })();

    return () => {
      mounted = false;
      resizeObserver?.disconnect();
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {
          // ignore
        }
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    map.setView([centerLat, centerLng], zoom);
    circleRef.current?.setLatLng([centerLat, centerLng]);
  }, [ready, centerLat, centerLng, zoom]);

  useEffect(() => {
    if (!ready) return;
    circleRef.current?.setRadius(radiusMeters);
  }, [ready, radiusMeters]);

  useEffect(() => {
    const L = LRef.current;
    const group = markersRef.current;
    if (!ready || !L || !group) return;
    group.clearLayers();
    for (const pin of pins) {
      const selected = pin.id === selectedId;
      const marker = L.marker([pin.lat, pin.lng], {
        icon: createHexIcon(L, pin, selected),
        zIndexOffset: selected ? 1000 : pin.urgent ? 500 : 100,
      });
      marker.on('click', () => onSelectRef.current(pin.id));
      marker.addTo(group);
    }
  }, [ready, pins, selectedId]);

  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    if (!ready || !L || !map) return;
    if (pickMarkerRef.current) {
      map.removeLayer(pickMarkerRef.current);
      pickMarkerRef.current = null;
    }
    if (pickedPoint) {
      pickMarkerRef.current = L.circleMarker([pickedPoint.lat, pickedPoint.lng], {
        radius: 9,
        color: '#ffffff',
        weight: 3,
        fillColor: '#059669',
        fillOpacity: 1,
        interactive: false,
      }).addTo(map);
    }
  }, [ready, pickedPoint]);

  return (
    <div
      ref={containerRef}
      className={cn('h-full w-full min-h-[320px]', pickMode && 'cursor-crosshair', className)}
      aria-label="İş Kovanı haritası"
    />
  );
}
