// Small shared helpers + static vocab used by onboarding, filters and cards.
import { Bus, TrainFront, TramFront, Plane, MapPin, Car, BedDouble, UtensilsCrossed, Compass } from 'lucide-react';

export const MODES = [
  { value: 'bus', label: 'Bus', icon: Bus, codeHint: 'WB-19 · Volvo 2214' },
  { value: 'train', label: 'Train', icon: TrainFront, codeHint: '12301 · Coach B2' },
  { value: 'metro', label: 'Metro', icon: TramFront, codeHint: 'Blue line' },
  { value: 'flight', label: 'Flight', icon: Plane, codeHint: '6E 2134' },
  { value: 'place', label: 'Place', icon: MapPin, codeHint: 'Platform 4 · Café' },
];
export const modeOf = (v) => MODES.find((m) => m.value === v) || MODES[4];

export const PURPOSES = ['Going home', 'Work', 'Trip', 'Exam', 'Interview', 'Wedding', 'Festival', 'Just vibes'];

export const NEEDS = [
  { value: 'stay', label: 'Stay', icon: BedDouble },
  { value: 'cab', label: 'Cab share', icon: Car },
  { value: 'food', label: 'Food buddy', icon: UtensilsCrossed },
  { value: 'explore', label: 'Explore', icon: Compass },
];
export const needOf = (v) => NEEDS.find((n) => n.value === v) || NEEDS[0];

export const TASTES = ['Indie', 'Bollywood', 'Lo-fi', 'Rock', 'Hip-Hop', 'Sufi', 'Bengali', 'Pop', 'Electronic', 'Classical', 'Punjabi', 'Alternative'];

export const HUES = [18, 42, 140, 175, 205, 265, 320, 350];

export const avatarBg = (hue) => `oklch(0.78 0.12 ${hue})`;

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || '·';

export function fmtDistance(d) {
  if (d == null) return '';
  if (d < 3) return 'Right here';
  if (d < 30) return `~${Math.round(d)} m`;
  if (d < 1000) return `${Math.round(d / 10) * 10} m`;
  return `${(d / 1000).toFixed(1)} km`;
}

export const fmtTime = (s) => {
  if (!Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
};

export const fmtClock = (ts) =>
  new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// Storage is namespaced by ?u= so you can open a second traveller in another tab.
const ns = new URLSearchParams(location.search).get('u') || 'main';
const KEY = `tunebuddy:v1:${ns}`;
export const store = {
  load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  },
  save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* quota */ }
  },
  clear() { localStorage.removeItem(KEY); },
};

export const FALLBACK_POS = { lat: 22.5839, lng: 88.3428 }; // Howrah Station
