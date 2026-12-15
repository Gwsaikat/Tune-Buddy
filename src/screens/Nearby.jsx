import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, SlidersHorizontal, Bus, Train, MapPin, Play, Pause,
  MessageCircle, Headphones, Check, X, ShieldCheck, Sparkles
} from 'lucide-react';
import { useApp } from '../state/AppState';
import { usePlayer } from '../state/Player';
import { DarkMap } from '../components/DarkMap';
import { Sheet, Button } from '../components/ui';
import { fmtDistance } from '../lib/util';

const TRANSPORT_MODES = [
  { value: 'all', label: 'All' },
  { value: 'bus', label: 'Bus', icon: Bus },
  { value: 'train', label: 'Train', icon: Train },
  { value: 'place', label: 'At this Place', icon: MapPin },
];

const INTEREST_TAGS = [
  'All', 'Study', 'Travel', 'Work', 'Music', 'Movie', 'Food', 'Explore', 'Sports'
];

export default function Nearby() {
  const { state, go, openPerson, openChat, setSettings, openDedicateModal } = useApp();
  const player = usePlayer();

  const [activeMode, setActiveMode] = useState('all');
  const [selectedPinId, setSelectedPinId] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [tempRadius, setTempRadius] = useState(state.settings.radius || 20);
  const [selectedInterests, setSelectedInterests] = useState(['All']);
  const [livePlaceName, setLivePlaceName] = useState('Haora Railway Terminal');

  const radius = state.settings.radius || 20;

  // Live Free Geocoding API: reverse geocode current position
  useEffect(() => {
    const lat = state.pos?.lat || 22.5839;
    const lng = state.pos?.lng || 88.3428;
    fetch(`/api/transit-detect?lat=${lat}&lng=${lng}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.place) {
          setLivePlaceName(data.place);
        }
      })
      .catch(() => {});
  }, [state.pos?.lat, state.pos?.lng]);

  // Filter nearby people based on distance and transport mode
  const people = useMemo(() => {
    return state.nearby.filter((p) => {
      // Distance filter
      const dist = p.distance || 0;
      if (dist > radius && !p.sameVehicle) return false;

      // Mode filter
      if (activeMode !== 'all') {
        const pMode = p.journey?.mode || 'train';
        if (activeMode === 'place' && p.sameVehicle) return false;
        if (activeMode !== 'place' && pMode !== activeMode) return false;
      }
      return true;
    });
  }, [state.nearby, radius, activeMode]);

  // Selected or first person for quick floating card
  const activeQuickPerson = useMemo(() => {
    if (!selectedPinId) return people.find((p) => p.name.includes('Riya')) || people[0] || null;
    return people.find((p) => p.id === selectedPinId) || people[0] || null;
  }, [people, selectedPinId]);

  const toggleInterest = (tag) => {
    if (tag === 'All') {
      setSelectedInterests(['All']);
    } else {
      const next = selectedInterests.includes(tag)
        ? selectedInterests.filter((t) => t !== tag && t !== 'All')
        : [...selectedInterests.filter((t) => t !== 'All'), tag];
      setSelectedInterests(next.length ? next : ['All']);
    }
  };

  return (
    <div className="screen nearby-screen">
      {/* Top Header matching Screen 2 in mockup */}
      <header className="nearby-top-nav">
        <button
          className="nearby-nav-btn"
          aria-label="Back to Home"
          onClick={() => go('home')}
        >
          <ArrowLeft size={20} />
        </button>

        <div className="nearby-title-block">
          <h1 className="nearby-title">People Near You</h1>
          <span className="nearby-sub mono">{radius} m radius</span>
        </div>

        <button
          className="nearby-nav-btn"
          aria-label="Filter Options"
          onClick={() => setFilterOpen(true)}
        >
          <SlidersHorizontal size={19} />
        </button>
      </header>

      {/* Transport Filter Pills Row (Screen 2 in mockup) */}
      <div className="nearby-mode-pills-row">
        {TRANSPORT_MODES.map((m) => {
          const isActive = activeMode === m.value;
          const Icon = m.icon;
          return (
            <button
              key={m.value}
              className={`mode-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveMode(m.value)}
            >
              {Icon && <Icon size={14} className="mode-pill-icon" />}
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Radar & Map Viewport */}
      <div className="dark-map-section">
        <DarkMap
          center={state.pos}
          radius={radius}
          people={people}
          onSelectPerson={(id) => setSelectedPinId(id)}
          selectedId={activeQuickPerson?.id}
          userPhoto={state.me?.photos?.[0]}
          windowNotes={state.windowNotes}
          onSelectNote={(note) => {
            state.toast({
              kind: 'wave',
              title: `📜 ${note.station}`,
              text: `"${note.text}" — by ${note.author?.name || 'Passenger'}`,
              action: note.track ? () => player.play(note.track) : undefined,
            });
          }}
        />

        {/* Floating Quick Glassmorphism Card (Screen 2 in mockup) */}
        {/* Strictly hidden when state.personId is active to prevent any overlap! */}
        <AnimatePresence>
          {!state.personId && activeQuickPerson && (
            <motion.div
              key={activeQuickPerson.id}
              className="map-floating-quick-card"
              initial={{ opacity: 0, y: 35, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 35, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            >
              <div
                className="mfqc-left-hit"
                onClick={() => openPerson(activeQuickPerson.id)}
                role="button"
                tabIndex={0}
              >
                <div className="mfqc-avatar-wrap">
                  <img
                    src={activeQuickPerson.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                    alt={activeQuickPerson.name}
                    className="mfqc-avatar"
                  />
                  {activeQuickPerson.selfieVerified && (
                    <span className="mfqc-online-dot" />
                  )}
                </div>

                <div className="mfqc-details">
                  <div className="mfqc-name-row">
                    <span className="mfqc-name">{activeQuickPerson.name}</span>
                    <span className="mfqc-distance mono">
                      <MapPin size={11} className="purple" /> {fmtDistance(activeQuickPerson.distance || 2)}
                    </span>
                  </div>

                  {activeQuickPerson.nowPlaying ? (
                    <div className="mfqc-listening-info">
                      <span className="mfqc-listen-label">Listening to</span>
                      <div className="mfqc-song-title ellipsis">
                        {activeQuickPerson.nowPlaying.title}
                      </div>
                      <div className="mfqc-artist-title ellipsis">
                        {activeQuickPerson.nowPlaying.artist}
                      </div>
                    </div>
                  ) : (
                    <div className="mfqc-quiet-label">Enjoying the travel breeze</div>
                  )}

                  {/* Travel Badge */}
                  <div className="mfqc-travel-tag ellipsis">
                    <Train size={12} className="purple" />
                    <span>On Train to {activeQuickPerson.journey?.to || 'Kolkata'}</span>
                    {activeQuickPerson.purpose ? <span className="muted"> · {activeQuickPerson.purpose}</span> : ''}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Play circle + Chat circle */}
              <div className="mfqc-actions">
                {activeQuickPerson.nowPlaying && (
                  <button
                    className={`mfqc-circle-btn play ${player.tunedTo?.id === activeQuickPerson.id && player.playing ? 'is-active' : ''}`}
                    onClick={() => {
                      if (player.tunedTo?.id === activeQuickPerson.id) {
                        player.toggle();
                      } else {
                        player.tuneIn(activeQuickPerson);
                      }
                    }}
                    aria-label="Play song"
                  >
                    {player.tunedTo?.id === activeQuickPerson.id && player.playing ? (
                      <Pause size={18} fill="#090a0f" />
                    ) : (
                      <Play size={18} fill="#090a0f" style={{ marginLeft: 2 }} />
                    )}
                  </button>
                )}

                <button
                  className="mfqc-circle-btn chat"
                  onClick={() => {
                    if (state.connections.includes(activeQuickPerson.id) || activeQuickPerson.connected) {
                      openChat(activeQuickPerson.id);
                    } else {
                      openDedicateModal(activeQuickPerson);
                    }
                  }}
                  aria-label="Connect or Chat"
                  title={state.connections.includes(activeQuickPerson.id) ? 'Open Chat' : 'Dedicate Song to Connect'}
                >
                  {state.connections.includes(activeQuickPerson.id) || activeQuickPerson.connected ? (
                    <MessageCircle size={18} />
                  ) : (
                    <Sparkles size={17} />
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Filters Modal / Bottom Sheet (Screen 8 in mockup) */}
      <Sheet open={filterOpen} onClose={() => setFilterOpen(false)} id="filter-sheet">
        <div className="filter-modal-content">
          <div className="fmc-head row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h2 className="t-title" style={{ fontSize: 18 }}>Filters</h2>
            <button className="icon-btn sm is-ghost" onClick={() => setFilterOpen(false)}>
              <X size={18} />
            </button>
          </div>

          {/* Distance Slider */}
          <div className="fmc-section">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="t-label">Distance</span>
              <span className="mono purple" style={{ fontWeight: 700 }}>{tempRadius} m</span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              step="5"
              value={tempRadius}
              onChange={(e) => setTempRadius(Number(e.target.value))}
              className="fmc-slider"
            />
            <div className="row t-sub mono" style={{ justifyContent: 'space-between', fontSize: 11, marginTop: 4 }}>
              <span>5 m</span>
              <span>20 m</span>
              <span>50 m</span>
              <span>100 m</span>
            </div>
          </div>

          {/* Transport Mode Selection */}
          <div className="fmc-section" style={{ marginTop: 20 }}>
            <span className="t-label" style={{ display: 'block', marginBottom: 10 }}>Transport Mode</span>
            <div className="fmc-transport-grid">
              {TRANSPORT_MODES.map((m) => {
                const isSelected = activeMode === m.value;
                const Icon = m.icon;
                return (
                  <button
                    key={m.value}
                    className={`fmc-mode-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => setActiveMode(m.value)}
                  >
                    {Icon ? <Icon size={20} /> : <span className="mono" style={{ fontSize: 15, fontWeight: 700 }}>✦</span>}
                    <span style={{ fontSize: 13, marginTop: 4 }}>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interests Pills */}
          <div className="fmc-section" style={{ marginTop: 20 }}>
            <span className="t-label" style={{ display: 'block', marginBottom: 10 }}>Interests</span>
            <div className="fmc-tags-wrap">
              {INTEREST_TAGS.map((tag) => {
                const on = selectedInterests.includes(tag);
                return (
                  <button
                    key={tag}
                    className={`fmc-tag-chip ${on ? 'is-on' : ''}`}
                    onClick={() => toggleInterest(tag)}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            block
            size="lg"
            className="btn-purple-glow"
            style={{ marginTop: 24 }}
            onClick={() => {
              setSettings({ radius: tempRadius });
              setFilterOpen(false);
            }}
          >
            Apply Filters
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
