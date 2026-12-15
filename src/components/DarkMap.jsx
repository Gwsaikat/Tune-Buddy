import { useEffect, useRef } from 'react';
import L from 'leaflet';

// Curated vibe ring colors — Purple & Lavender aesthetic
const VIBE_COLORS = {
  'bot-riya': { ring: '#a855f7', note: '#c084fc', bg: 'rgba(168, 85, 247, 0.25)' },
  'bot-aman': { ring: '#9333ea', note: '#a855f7', bg: 'rgba(147, 51, 234, 0.25)' },
  'bot-nikhil': { ring: '#7c3aed', note: '#8b5cf6', bg: 'rgba(124, 58, 237, 0.25)' },
  'bot-sneha': { ring: '#c084fc', note: '#d8b4fe', bg: 'rgba(192, 132, 252, 0.25)' },
  'bot-meher': { ring: '#8b5cf6', note: '#a78bfa', bg: 'rgba(139, 92, 246, 0.25)' },
  'bot-kabir': { ring: '#6d28d9', note: '#8b5cf6', bg: 'rgba(109, 40, 217, 0.25)' },
};

export function DarkMap({ center, radius = 20, people = [], onSelectPerson, selectedId, userPhoto, windowNotes = [], onSelectNote }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);
  const circlesGroupRef = useRef(null);
  const userMarkerRef = useRef(null);

  const defaultCenter = center || { lat: 22.5839, lng: 88.3428 };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [defaultCenter.lat, defaultCenter.lng],
        zoom: 18,
        zoomControl: false,
        attributionControl: false,
      });

      // OpenStreetMap (100% Free, No Watermark, No API Key required, Full Transit & Street Detail)
      L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        }
      ).addTo(map);

      // Add zoom control top-right
      L.control.zoom({ position: 'topright' }).addTo(map);

      circlesGroupRef.current = L.layerGroup().addTo(map);
      markersGroupRef.current = L.layerGroup().addTo(map);

      // Deselect on map click
      map.on('click', (e) => {
        if (e.originalEvent?.target?.classList?.contains('leaflet-container') || e.originalEvent?.target?.tagName === 'path') {
          if (onSelectPerson) onSelectPerson(null);
        }
      });

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update Center, Radar Circles & User Beacon
  useEffect(() => {
    const map = mapInstanceRef.current;
    const circleGroup = circlesGroupRef.current;
    if (!map || !circleGroup) return;

    const lat = center?.lat || defaultCenter.lat;
    const lng = center?.lng || defaultCenter.lng;

    map.setView([lat, lng], radius <= 25 ? 19 : radius <= 50 ? 18 : 17, { animate: true });

    circleGroup.clearLayers();

    // Concentric Range Rings (10m, 20m, or dynamic radius)
    const ringRadii = [10, Math.max(radius, 20)];
    ringRadii.forEach((r, idx) => {
      L.circle([lat, lng], {
        radius: r,
        color: idx === 1 ? '#c084fc' : 'rgba(168, 85, 247, 0.4)',
        weight: idx === 1 ? 1.5 : 1,
        dashArray: idx === 1 ? '5, 8' : '3, 6',
        fillColor: idx === 1 ? '#a855f7' : '#8b5cf6',
        fillOpacity: idx === 1 ? 0.06 : 0.03,
      }).addTo(circleGroup);
    });

    // Current User Beacon with "You" label and animated radar sweep
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    const myPhoto = userPhoto || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80';

    const userIcon = L.divIcon({
      className: 'map-user-beacon-wrap',
      html: `
        <div class="radar-center-beacon">
          <div class="radar-sweep-beam"></div>
          <div class="radar-user-avatar-wrap">
            <img src="${myPhoto}" alt="You" class="radar-user-avatar" />
            <span class="radar-user-label">You</span>
          </div>
        </div>
      `,
      iconSize: [64, 64],
      iconAnchor: [32, 32],
    });

    userMarkerRef.current = L.marker([lat, lng], { icon: userIcon, zIndexOffset: 2000 }).addTo(map);
  }, [center?.lat, center?.lng, radius, userPhoto]);

  // Update Passenger Pins
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = markersGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    people.forEach((p) => {
      if (!p.pos || !p.pos.lat || !p.pos.lng) return;

      const isSelected = selectedId === p.id;
      const photo = p.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80';
      const vibe = VIBE_COLORS[p.id] || { ring: '#a855f7', note: '#a855f7', bg: 'rgba(168, 85, 247, 0.2)' };

      const markerHtml = `
        <div class="radar-passenger-pin ${isSelected ? 'is-selected' : ''}">
          <div class="rpp-avatar-wrap" style="--ring-color: ${vibe.ring}; --ring-glow: ${vibe.bg}">
            <img src="${photo}" alt="${p.name}" class="rpp-avatar" />
            <span class="rpp-music-badge" style="background: ${vibe.note}">♪</span>
          </div>
          <div class="rpp-label ${isSelected ? 'is-visible' : ''}">
            <span class="rpp-name">${p.name.split(' ')[0]}</span>
            ${p.nowPlaying ? `<span class="rpp-track ellipsis">♪ ${p.nowPlaying.title}</span>` : ''}
          </div>
        </div>
      `;

      const icon = L.divIcon({
        className: 'custom-radar-icon',
        html: markerHtml,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const marker = L.marker([p.pos.lat, p.pos.lng], { icon });
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (onSelectPerson) onSelectPerson(p.id);
      });

      marker.addTo(group);
    });

    // Render Station Window Notes (Passing Station Confessions)
    (windowNotes || []).forEach((wn, idx) => {
      const lat = (center?.lat || defaultCenter.lat) + (idx === 0 ? 0.0001 : idx === 1 ? -0.00012 : 0.00008);
      const lng = (center?.lng || defaultCenter.lng) + (idx === 0 ? -0.00014 : idx === 1 ? 0.00011 : -0.00016);

      const noteHtml = `
        <div class="radar-note-pin" title="${wn.station}: ${wn.text}">
          <span class="rnp-badge">📜</span>
          <span class="rnp-label ellipsis">${wn.station.split('·')[0].trim()}</span>
        </div>
      `;

      const icon = L.divIcon({
        className: 'custom-radar-note-icon',
        html: noteHtml,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const marker = L.marker([lat, lng], { icon, zIndexOffset: 800 });
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (onSelectNote) onSelectNote(wn);
      });
      marker.addTo(group);
    });
  }, [people, selectedId, onSelectPerson, windowNotes, onSelectNote, center?.lat, center?.lng]);

  return (
    <div className="dark-map-wrapper">
      <div ref={mapContainerRef} className="leaflet-dark-container" />

      {/* Radar Distance Scale Line (Screen 2 in mockup) */}
      <div className="radar-scale-bar">
        <span>0m</span>
        <div className="radar-scale-line"></div>
        <span>10m</span>
        <div className="radar-scale-line"></div>
        <span>{radius}m</span>
      </div>
    </div>
  );
}
