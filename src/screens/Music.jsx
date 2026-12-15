import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search, Play, Pause, Headphones, Heart, Shuffle, SkipBack, SkipForward, Repeat,
  Users, ChevronDown, Sparkles, X, FileText
} from 'lucide-react';
import { useApp } from '../state/AppState';
import { usePlayer } from '../state/Player';
import { Art, Button, Equalizer, IconButton, Scrubber } from '../components/ui';
import { fmtTime } from '../lib/util';

const DEFAULT_TRACK = {
  id: 'king-maan-meri-jaan',
  title: 'Maan Meri Jaan',
  artist: 'King',
  album: 'Champagne Talk',
  art: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&auto=format&fit=crop&q=80',
  duration: 222000,
  preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/4b/36/4f/4b364f3d-55e1-512c-cb07-42f7c001ec6a/mzaf_11306359055877861962.plus.aac.p.m4a',
};

export default function Music() {
  const { state, openPerson, toast } = useApp();
  const player = usePlayer();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(false);
  const [liked, setLiked] = useState(false);
  const [lyrics, setLyrics] = useState(null);
  const [showLyrics, setShowLyrics] = useState(false);

  const currentTrack = player.track || DEFAULT_TRACK;

  // Fetch trending
  useEffect(() => {
    fetch('/api/trending')
      .then((r) => r.json())
      .then((d) => setTrending(d.tracks || []))
      .catch(() => {});
  }, []);

  // Fetch Lyrics from Free LRCLIB API via backend
  useEffect(() => {
    if (!currentTrack?.title) return;
    setLyrics(null);
    fetch(`/api/lyrics?track=${encodeURIComponent(currentTrack.title)}&artist=${encodeURIComponent(currentTrack.artist || '')}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.plainLyrics) {
          setLyrics(data.plainLyrics);
        }
      })
      .catch(() => {});
  }, [currentTrack?.title, currentTrack?.artist]);

  // Search
  useEffect(() => {
    const q = query.trim();
    if (!q) { setResults([]); return; }
    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((d) => { setResults(d.tracks || []); setLoading(false); })
        .catch(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const coListeners = state.nearby.slice(0, 3);

  return (
    <div className="screen music-screen">
      {/* Featured Full Player Card matching Screen 9 in mockup */}
      <section className="music-featured-player card">
        <div className="mfp-art-wrap">
          <img src={currentTrack.art} alt={currentTrack.title} className="mfp-art" />
          <button
            className={`mfp-heart-btn ${liked ? 'is-liked' : ''}`}
            onClick={() => setLiked(!liked)}
            aria-label="Like"
          >
            <Heart size={20} fill={liked ? '#ec4899' : 'none'} stroke={liked ? '#ec4899' : '#fff'} />
          </button>
        </div>

        <div className="mfp-track-info">
          <div className="mfp-title ellipsis">{currentTrack.title}</div>
          <div className="mfp-artist ellipsis">{currentTrack.artist}</div>
        </div>

        {/* Scrubber & Time */}
        <div className="mfp-scrubber-block">
          <Scrubber
            value={player.time || 80}
            max={player.duration || 222}
            onSeek={player.seek}
          />
          <div className="mfp-timestamps mono">
            <span>{fmtTime(player.time || 80)}</span>
            <span>{fmtTime(player.duration || 222)}</span>
          </div>
        </div>

        {/* Controls: Shuffle, Prev, Play, Next, Repeat */}
        <div className="mfp-controls-row">
          <IconButton icon={Shuffle} size="sm" variant="ghost" label="Shuffle" />
          <IconButton icon={SkipBack} size="md" variant="ghost" label="Previous" onClick={player.prev} />
          <button
            className="mfp-play-white-circle"
            onClick={() => (player.track ? player.toggle() : player.play(DEFAULT_TRACK))}
            aria-label="Play/Pause"
          >
            {player.playing ? <Pause size={24} fill="#090a0f" /> : <Play size={24} fill="#090a0f" style={{ marginLeft: 2 }} />}
          </button>
          <IconButton icon={SkipForward} size="md" variant="ghost" label="Next" onClick={player.next} />
          <IconButton icon={Repeat} size="sm" variant="ghost" label="Repeat" />
        </div>

        {/* Ambient Soundscapes Selector (Track Clatter, Rain on Window, Station Breeze) */}
        <div className="mfp-soundscape-block">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span className="t-label purple" style={{ fontSize: 11 }}>
              🎧 Ambient Soundscape Overlay
            </span>
            {player.soundscape !== 'none' && (
              <span className="mono t-sub" style={{ fontSize: 11 }}>
                Vol: {Math.round(player.soundscapeVol * 100)}%
              </span>
            )}
          </div>

          <div className="mfp-soundscape-pills">
            {[
              { id: 'none', label: 'Off', icon: '🔇' },
              { id: 'train', label: '🚆 Rail Clatter', icon: '🚆' },
              { id: 'rain', label: '🌧️ Window Rain', icon: '🌧️' },
              { id: 'breeze', label: '☕ Station Breeze', icon: '☕' },
            ].map((snd) => (
              <button
                key={snd.id}
                type="button"
                className={`mfp-sound-pill ${player.soundscape === snd.id ? 'is-active' : ''}`}
                onClick={() => {
                  player.setSoundscape(snd.id);
                  if (snd.id !== 'none') {
                    toast({
                      title: `${snd.label} Active`,
                      text: 'Web Audio transit synthesis running under playback.',
                    });
                  }
                }}
              >
                <span>{snd.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Synchronized Earphone Splitter Session Banner */}
        {state.earphoneSession?.active && (
          <div className="mfp-splitter-session-card">
            <div className="row" style={{ gap: 8, alignItems: 'center' }}>
              <Headphones size={16} className="purple" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 650, fontSize: 13 }}>
                  🎧 Earphone Splitter Active with {state.earphoneSession.peer?.name}
                </div>
                <div className="t-sub ellipsis" style={{ fontSize: 11 }}>
                  Ek Earphone Mera, Ek Tera · Both ears locked
                </div>
              </div>
              <button
                className="btn btn-outline btn-sm"
                onClick={state.endEarphoneSession}
                style={{ fontSize: 11, padding: '3px 8px' }}
              >
                Unplug
              </button>
            </div>
          </div>
        )}

        {/* Co-listening Pill (Screen 9 in mockup) */}
        <div
          className="mfp-colistening-pill"
          onClick={() => {
            setShowLyrics(!showLyrics);
            toast({ title: 'Co-listening Session', text: '3 passengers are tuned into this vibe.' });
          }}
          role="button"
          tabIndex={0}
        >
          <div className="mfp-avatar-stack">
            {coListeners.map((p) => (
              <img
                key={p.id}
                src={p.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt={p.name}
                className="mfp-stack-avatar"
              />
            ))}
          </div>
          <span className="mfp-colisten-text">Listening with 3 people nearby</span>
          <ChevronDown size={14} className="muted" />
        </div>

        {/* Live Lyrics Display */}
        {lyrics && (
          <div className="mfp-lyrics-box">
            <div className="row" style={{ gap: 6, alignItems: 'center', marginBottom: 6 }}>
              <FileText size={13} className="purple" />
              <span className="t-label purple">Live Lyrics (LRCLIB API)</span>
            </div>
            <pre className="mfp-lyrics-text">{lyrics.slice(0, 320)}...</pre>
          </div>
        )}
      </section>

      {/* Search Bar */}
      <div className="home-search-wrap" style={{ marginTop: 24, marginBottom: 16 }}>
        <Search size={18} className="home-search-icon" />
        <input
          type="text"
          className="home-search-input"
          placeholder="Search songs, artists on iTunes..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && <button className="home-search-clear" onClick={() => setQuery('')}>×</button>}
      </div>

      {/* Search results or trending list */}
      <section className="music-list-section">
        <h2 className="t-head" style={{ fontSize: 16, marginBottom: 12 }}>
          {query ? (loading ? 'Searching iTunes...' : `Results (${results.length})`) : 'Popular on Route'}
        </h2>

        <div className="music-track-cards-list">
          {(query ? results : trending.slice(0, 8)).map((t) => {
            const isPlayingThis = player.track?.id === t.id && player.playing;
            return (
              <div
                key={t.id}
                className={`music-list-item card ${isPlayingThis ? 'is-active' : ''}`}
                onClick={() => player.play(t)}
              >
                <Art track={t} size={46} radius={10} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="ellipsis" style={{ fontWeight: 650, fontSize: 14 }}>{t.title}</div>
                  <div className="t-sub ellipsis" style={{ fontSize: 12 }}>{t.artist}</div>
                </div>
                <button className="icon-btn sm is-ghost" aria-label="Play">
                  {isPlayingThis ? <Pause size={16} /> : <Play size={16} />}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
