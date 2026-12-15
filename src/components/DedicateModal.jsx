import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music2, Search, Sparkles, Send, X, Play, Pause, ShieldCheck, Heart } from 'lucide-react';
import { useApp } from '../state/AppState';
import { usePlayer } from '../state/Player';
import { Art, Button, IconButton } from './ui';

const PRESET_TRACKS = [
  {
    id: 'arctic-i-wanna-be-yours',
    title: 'I Wanna Be Yours',
    artist: 'Arctic Monkeys',
    art: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&auto=format&fit=crop&q=80',
    preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/bf/19/31/bf19313a-a11c-c76a-5412-dfa6840d216f/mzaf_15783305417936166540.plus.aac.p.m4a',
  },
  {
    id: 'king-maan-meri-jaan',
    title: 'Maan Meri Jaan',
    artist: 'King',
    art: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&auto=format&fit=crop&q=80',
    preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/4b/36/4f/4b364f3d-55e1-512c-cb07-42f7c001ec6a/mzaf_11306359055877861962.plus.aac.p.m4a',
  },
  {
    id: 'arijit-kesariya',
    title: 'Kesariya',
    artist: 'Arijit Singh',
    art: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&auto=format&fit=crop&q=80',
    preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/33/c7/27/33c7271e-f38b-8219-c063-44ee1f52da3f/mzaf_13506456012461973685.plus.aac.p.m4a',
  },
  {
    id: 'stephen-until-i-found-you',
    title: 'Until I Found You',
    artist: 'Stephen Sanchez',
    art: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=300&auto=format&fit=crop&q=80',
    preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/1f/26/63/1f26639c-5a9e-055a-e999-52d3a39e7cfa/mzaf_10339994645255479491.plus.aac.p.m4a',
  },
];

export function DedicateModal() {
  const { state, closeDedicateModal, dedicateSong, toast } = useApp();
  const player = usePlayer();
  const peer = state.dedicateModal.peer;
  const passes = state.travelPasses;

  const defaultTrack = player.track || PRESET_TRACKS[0];
  const [selectedTrack, setSelectedTrack] = useState(defaultTrack);
  const [note, setNote] = useState('');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  if (!state.dedicateModal.open || !peer) return null;

  const handleSearch = async (q) => {
    setQuery(q);
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const resp = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await resp.json();
      setSearchResults(data.tracks || []);
    } catch (e) {
      // ignore
    } finally {
      setSearching(false);
    }
  };

  const handleSend = () => {
    if (passes <= 0) {
      toast({
        kind: 'info',
        title: 'Zero Passes Left',
        text: 'Daily travel passes limit spam so every dedication matters. Resets tomorrow.',
      });
      return;
    }
    const success = dedicateSong(peer.id, selectedTrack, note.trim() || 'Felt like this track matched your travel vibe 🎧');
    if (success) {
      closeDedicateModal();
    }
  };

  return (
    <div className="sheet-backdrop" style={{ zIndex: 9999 }}>
      <motion.div
        className="dedicate-modal-card card"
        initial={{ opacity: 0, scale: 0.94, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 30 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      >
        {/* Header */}
        <div className="dmc-head">
          <div className="row" style={{ gap: 8, alignItems: 'center' }}>
            <span className="dmc-icon-badge">
              <Music2 size={18} className="purple" />
            </span>
            <div>
              <div className="t-head" style={{ fontSize: 16 }}>
                Dedicate Song to {peer.name}
              </div>
              <div className="t-sub" style={{ fontSize: 12 }}>
                Mixtape Courting · Zero Cold DMs
              </div>
            </div>
          </div>
          <button className="icon-btn sm is-ghost" onClick={closeDedicateModal} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Travel Pass Token Balance Counter */}
        <div className={`dmc-pass-banner ${passes === 0 ? 'is-depleted' : ''}`}>
          <div className="row" style={{ gap: 8, alignItems: 'center' }}>
            <span className="dmc-token-icon">🪙</span>
            <div>
              <div className="dmc-pass-title">
                {passes} / 3 Daily Travel Passes Remaining
              </div>
              <div className="dmc-pass-sub">
                {passes > 0
                  ? 'Each dedication costs 1 pass to keep connections genuine and spam-free.'
                  : 'Daily pass quota reached. Ensures girls and boys get thoughtful connections without inbox overload.'}
              </div>
            </div>
          </div>
        </div>

        {/* Selected Track Preview Card */}
        <div className="dmc-track-card">
          <Art track={selectedTrack} size={50} radius={10} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="t-label purple" style={{ fontSize: 11, marginBottom: 2 }}>
              Dedicating This Track
            </div>
            <div className="ellipsis" style={{ fontWeight: 650, fontSize: 14 }}>
              {selectedTrack.title}
            </div>
            <div className="t-sub ellipsis" style={{ fontSize: 12 }}>
              {selectedTrack.artist}
            </div>
          </div>
          <button
            className="icon-btn sm is-ghost"
            onClick={() => {
              if (player.track?.id === selectedTrack.id && player.playing) {
                player.toggle();
              } else {
                player.play(selectedTrack);
              }
            }}
            aria-label="Preview"
          >
            {player.track?.id === selectedTrack.id && player.playing ? (
              <Pause size={18} />
            ) : (
              <Play size={18} />
            )}
          </button>
        </div>

        {/* Search or Quick Choose */}
        <div className="dmc-search-wrap">
          <Search size={15} className="muted" />
          <input
            type="text"
            className="dmc-search-input"
            placeholder="Search any song on iTunes to dedicate..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {query && (
            <button className="dmc-clear" onClick={() => { setQuery(''); setSearchResults([]); }}>
              ×
            </button>
          )}
        </div>

        {/* Search Results Dropdown or Preset Chips */}
        {searchResults.length > 0 ? (
          <div className="dmc-results-list">
            {searchResults.slice(0, 4).map((t) => (
              <div
                key={t.id}
                className={`dmc-result-row ${selectedTrack.id === t.id ? 'is-selected' : ''}`}
                onClick={() => setSelectedTrack(t)}
              >
                <Art track={t} size={32} radius={6} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="ellipsis" style={{ fontSize: 13, fontWeight: 600 }}>{t.title}</div>
                  <div className="t-sub ellipsis" style={{ fontSize: 11 }}>{t.artist}</div>
                </div>
                {selectedTrack.id === t.id && <Sparkles size={14} className="purple" />}
              </div>
            ))}
          </div>
        ) : (
          <div className="dmc-preset-chips">
            <span className="t-sub" style={{ fontSize: 11, marginRight: 4 }}>Quick vibes:</span>
            {PRESET_TRACKS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`dmc-chip ${selectedTrack.id === t.id ? 'is-active' : ''}`}
                onClick={() => setSelectedTrack(t)}
              >
                ♪ {t.title.split(' ')[0]}
              </button>
            ))}
          </div>
        )}

        {/* 1-Line Vibe Note */}
        <div className="dmc-note-wrap">
          <label className="t-label muted" style={{ fontSize: 11, marginBottom: 4, display: 'block' }}>
            Add a 1-line note (Optional):
          </label>
          <input
            type="text"
            className="dmc-note-input"
            placeholder="e.g. This track feels like looking out a train window at dusk..."
            value={note}
            maxLength={100}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {/* Submit Button */}
        <div className="dmc-actions">
          <Button
            block
            size="lg"
            icon={Send}
            disabled={passes <= 0}
            onClick={handleSend}
            className="btn-purple-glow"
          >
            {passes > 0 ? `Dedicate Song (${passes} Pass Left)` : '0 Passes Remaining Today'}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
