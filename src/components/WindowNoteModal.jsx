import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Music2, Send, X, Feather, Sparkles } from 'lucide-react';
import { useApp } from '../state/AppState';
import { usePlayer } from '../state/Player';
import { Art, Button } from './ui';

export function WindowNoteModal() {
  const { state, closeWindowNoteModal, dropWindowNote, toast } = useApp();
  const player = usePlayer();

  const [text, setText] = useState('');
  const [station, setStation] = useState(
    state.journey?.from ? `${state.journey.from} Jn · Live Route` : 'Howrah Jn · Mile 0'
  );
  const [attachTrack, setAttachTrack] = useState(true);

  if (!state.windowNoteModal) return null;

  const currentTrack = player.track || {
    id: 'arctic-i-wanna-be-yours',
    title: 'I Wanna Be Yours',
    artist: 'Arctic Monkeys',
    art: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&auto=format&fit=crop&q=80',
    preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/bf/19/31/bf19313a-a11c-c76a-5412-dfa6840d216f/mzaf_15783305417936166540.plus.aac.p.m4a',
  };

  const handleDrop = () => {
    if (!text.trim()) {
      toast({ title: 'Enter a thought', text: 'Write a few words to leave on the station glass.' });
      return;
    }
    dropWindowNote({
      text: text.trim(),
      station: station.trim() || 'Live Transit',
      track: attachTrack ? currentTrack : null,
    });
    closeWindowNoteModal();
  };

  return (
    <div className="sheet-backdrop" style={{ zIndex: 9999 }}>
      <motion.div
        className="window-note-modal card"
        initial={{ opacity: 0, scale: 0.94, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 30 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      >
        <div className="dmc-head">
          <div className="row" style={{ gap: 8, alignItems: 'center' }}>
            <span className="dmc-icon-badge" style={{ background: 'rgba(236, 72, 153, 0.15)', color: '#ec4899' }}>
              <Feather size={18} />
            </span>
            <div>
              <div className="t-head" style={{ fontSize: 16 }}>
                Drop a Window Note 📜
              </div>
              <div className="t-sub" style={{ fontSize: 12 }}>
                Passing Station Confessions & Thoughts
              </div>
            </div>
          </div>
          <button className="icon-btn sm is-ghost" onClick={closeWindowNoteModal} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Station Location */}
        <div className="wnm-field">
          <label className="t-label muted" style={{ fontSize: 11, marginBottom: 4, display: 'block' }}>
            Station / Transit Location:
          </label>
          <div className="row" style={{ gap: 6, alignItems: 'center' }}>
            <MapPin size={14} className="purple" />
            <input
              type="text"
              className="wnm-input"
              value={station}
              onChange={(e) => setStation(e.target.value)}
              placeholder="e.g. Bardhaman Jn · Mile 67"
            />
          </div>
        </div>

        {/* Confession Text Area */}
        <div className="wnm-field">
          <label className="t-label muted" style={{ fontSize: 11, marginBottom: 4, display: 'block' }}>
            Fleeting Thought (Max 160 characters):
          </label>
          <textarea
            className="wnm-textarea"
            rows={3}
            maxLength={160}
            placeholder="Rain on the window glass. Mohit Chauhan hits different when you leave home behind..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="mono muted text-right" style={{ fontSize: 11, marginTop: 4 }}>
            {text.length} / 160
          </div>
        </div>

        {/* Attached Track Preview */}
        <div className="wnm-track-toggle card">
          <label className="row" style={{ gap: 8, alignItems: 'center', cursor: 'pointer', flex: 1 }}>
            <input
              type="checkbox"
              checked={attachTrack}
              onChange={(e) => setAttachTrack(e.target.checked)}
              style={{ accentColor: 'var(--purple)' }}
            />
            <span style={{ fontSize: 13, fontWeight: 600 }}>Attach Soundtrack to Window Note</span>
          </label>
          {attachTrack && currentTrack && (
            <div className="row" style={{ gap: 8, alignItems: 'center', marginTop: 8 }}>
              <Art track={currentTrack} size={36} radius={6} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="ellipsis" style={{ fontSize: 13, fontWeight: 600 }}>{currentTrack.title}</div>
                <div className="t-sub ellipsis" style={{ fontSize: 11 }}>{currentTrack.artist}</div>
              </div>
            </div>
          )}
        </div>

        <div className="wnm-actions">
          <Button
            block
            size="lg"
            icon={Send}
            disabled={!text.trim()}
            onClick={handleDrop}
            className="btn-mint-glow"
          >
            Leave on Station Window Glass
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
