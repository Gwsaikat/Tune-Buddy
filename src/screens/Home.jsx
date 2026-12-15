import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Bell, Search, Radio, Bus, Sparkles, Play, Pause,
  Headphones, Users, Compass, ChevronRight, Check
} from 'lucide-react';
import { useApp } from '../state/AppState';
import { usePlayer } from '../state/Player';
import { Art, Button } from '../components/ui';

const RECENT_TRACKS = [
  {
    id: 'king-maan-meri-jaan',
    title: 'Maan Meri Jaan',
    artist: 'King',
    album: 'Champagne Talk',
    art: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&auto=format&fit=crop&q=80',
    artSm: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=200&auto=format&fit=crop&q=80',
    preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/4b/36/4f/4b364f3d-55e1-512c-cb07-42f7c001ec6a/mzaf_11306359055877861962.plus.aac.p.m4a',
  },
  {
    id: 'arctic-i-wanna-be-yours',
    title: 'I Wanna Be Yours',
    artist: 'Arctic Monkeys',
    album: 'AM',
    art: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&auto=format&fit=crop&q=80',
    artSm: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=200&auto=format&fit=crop&q=80',
    preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/bf/19/31/bf19313a-a11c-c76a-5412-dfa6840d216f/mzaf_15783305417936166540.plus.aac.p.m4a',
  },
  {
    id: 'arijit-kesariya',
    title: 'Kesariya',
    artist: 'Arijit Singh',
    album: 'Brahmastra',
    art: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    artSm: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80',
    preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/33/c7/27/33c7271e-f38b-8219-c063-44ee1f52da3f/mzaf_13506456012461973685.plus.aac.p.m4a',
  },
  {
    id: 'stephen-until-i-found-you',
    title: 'Until I Found You',
    artist: 'Stephen Sanchez',
    album: 'Easy On My Eyes',
    art: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&auto=format&fit=crop&q=80',
    artSm: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=200&auto=format&fit=crop&q=80',
    preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/1f/26/63/1f26639c-5a9e-055a-e999-52d3a39e7cfa/mzaf_10339994645255479491.plus.aac.p.m4a',
  },
];

export default function Home() {
  const {
    state,
    go,
    openPerson,
    openWindowNoteModal,
    likeWindowNote,
    dismissSoulmateAlert,
    toast,
  } = useApp();
  const player = usePlayer();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Live search from backend iTunes API
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const resp = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await resp.json();
        setSearchResults(data.tracks || []);
      } catch (err) {
        // ignore
      } finally {
        setSearching(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  const userName = state.me?.name || 'Saikat';
  const userPhoto = state.me?.photos?.[0] || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80';

  return (
    <div className="screen home-screen">
      {/* Top Header Bar */}
      <header className="home-top-bar">
        <div className="home-user-badge" onClick={() => go('me')} role="button" tabIndex={0}>
          <img src={userPhoto} alt={userName} className="home-avatar" />
          <div className="home-greeting">
            <span className="t-label muted">Good evening</span>
            <span className="home-user-name">{userName}</span>
          </div>
        </div>

        <div className="row" style={{ gap: 8, alignItems: 'center' }}>
          {/* Anti-Spam Daily Travel Pass Pill */}
          <div
            className="home-pass-pill"
            onClick={() =>
              toast({
                title: 'Daily Travel Passes',
                text: `${state.travelPasses}/3 remaining. Limits spam and keeps every song dedication meaningful!`,
              })
            }
            role="button"
            tabIndex={0}
          >
            <span className="mono">🪙 {state.travelPasses}/3</span>
            <span className="pass-text">Passes</span>
          </div>

          <button
            className="home-bell-btn"
            aria-label="Notifications"
            onClick={() => toast({ title: 'Transit Radar Active', text: '5 co-travelers detected listening nearby.' })}
          >
            <Bell size={20} />
            <span className="home-bell-dot" />
          </button>
        </div>
      </header>

      {/* Serendipity "Soulmate Lock" Alert Banner */}
      {state.soulmateAlert && (
        <section className="home-soulmate-banner card">
          <div className="hsb-glow" />
          <div className="row" style={{ gap: 12, alignItems: 'center' }}>
            <div className="hsb-art-stack">
              <img
                src={state.soulmateAlert.peer.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt={state.soulmateAlert.peer.name}
                className="hsb-avatar"
              />
              <span className="hsb-sparkle-badge">✨</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="t-label purple" style={{ fontSize: 11 }}>
                SERENDIPITY · SOULMATE LOCK
              </div>
              <div className="ellipsis" style={{ fontWeight: 700, fontSize: 14 }}>
                You & {state.soulmateAlert.peer.name} are both listening to {state.soulmateAlert.track.artist || 'the same vibe'}!
              </div>
              <div className="t-sub ellipsis" style={{ fontSize: 12 }}>
                2m away on your train · Zero chance encounter
              </div>
            </div>
            <div className="row" style={{ gap: 6 }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => openPerson(state.soulmateAlert.peer.id)}
              >
                View Profile
              </button>
              <button
                className="icon-btn sm is-ghost"
                onClick={dismissSoulmateAlert}
                aria-label="Dismiss"
              >
                ×
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Atmospheric Travel Hero Banner */}
      <section className="home-hero-card">
        <div className="home-hero-overlay" />
        <div className="home-hero-content">
          <h1 className="home-hero-title">
            Music travels<br />better together.
          </h1>
          <p className="home-hero-sub">
            Discover people around you who feel the same rhythm.
          </p>
        </div>
      </section>

      {/* Global Search Bar */}
      <div className="home-search-wrap">
        <Search size={18} className="home-search-icon" />
        <input
          type="text"
          className="home-search-input"
          placeholder="Search songs, artists, or people..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button className="home-search-clear" onClick={() => setQuery('')}>×</button>
        )}
      </div>

      {/* Live Search Results Dropdown/Overlay */}
      {searchResults.length > 0 && (
        <div className="home-search-results card">
          <div className="t-label" style={{ padding: '8px 12px 4px' }}>Search Results</div>
          {searchResults.slice(0, 6).map((t) => (
            <div key={t.id} className="home-search-item" onClick={() => { player.play(t); setQuery(''); }}>
              <Art track={t} size={40} radius={8} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="ellipsis" style={{ fontWeight: 650, fontSize: 13.5 }}>{t.title}</div>
                <div className="t-sub ellipsis" style={{ fontSize: 12 }}>{t.artist}</div>
              </div>
              <Play size={16} className="purple" />
            </div>
          ))}
        </div>
      )}

      {/* 3 Signature Feature Cards */}
      <section className="home-feature-cards">
        {/* 1: People Near You */}
        <div
          className="home-feature-card"
          onClick={() => go('nearby')}
          role="button"
          tabIndex={0}
        >
          <div className="hfc-icon-wrap is-purple">
            <Radio size={22} strokeWidth={2.2} />
          </div>
          <div className="hfc-text">
            <div className="hfc-title">People Near You</div>
            <div className="hfc-desc">See what they're listening to</div>
          </div>
          <ChevronRight size={18} className="hfc-arrow" />
        </div>

        {/* 2: Same Route */}
        <div
          className="home-feature-card"
          onClick={() => go('board')}
          role="button"
          tabIndex={0}
        >
          <div className="hfc-icon-wrap is-amber">
            <Bus size={22} strokeWidth={2.2} />
          </div>
          <div className="hfc-text">
            <div className="hfc-title">Same Route</div>
            <div className="hfc-desc">Find travelers going your way</div>
          </div>
          <ChevronRight size={18} className="hfc-arrow" />
        </div>

        {/* 3: Mood & Vibe */}
        <div
          className="home-feature-card"
          onClick={() => go('music')}
          role="button"
          tabIndex={0}
        >
          <div className="hfc-icon-wrap is-pink">
            <Sparkles size={22} strokeWidth={2.2} />
          </div>
          <div className="hfc-text">
            <div className="hfc-title">Mood & Vibe</div>
            <div className="hfc-desc">Meet people with similar taste</div>
          </div>
          <ChevronRight size={18} className="hfc-arrow" />
        </div>
      </section>

      {/* Passing Station Confessions (Window Notes Feed) */}
      <section className="home-window-notes-section">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div className="row" style={{ gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 16 }}>📜</span>
            <h2 className="t-head" style={{ fontSize: 16 }}>Passing Station Confessions</h2>
          </div>
          <button
            className="btn btn-outline btn-sm"
            onClick={openWindowNoteModal}
            style={{ fontSize: 12, padding: '4px 10px' }}
          >
            + Drop Note
          </button>
        </div>

        <div className="home-window-notes-carousel">
          {state.windowNotes.map((note) => (
            <div key={note.id} className="home-window-note-card card">
              <div className="hwn-head">
                <span className="hwn-station-tag">{note.station}</span>
                <span className="hwn-time mono">{note.time || 'Live'}</span>
              </div>
              <p className="hwn-text">{note.text}</p>
              <div className="hwn-footer">
                <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                  {note.track && (
                    <button
                      className="hwn-track-pill"
                      onClick={() => player.play(note.track)}
                      title="Play attached soundtrack"
                    >
                      <Play size={11} fill="currentColor" />
                      <span className="ellipsis" style={{ maxWidth: 110 }}>{note.track.title}</span>
                    </button>
                  )}
                  <span className="t-sub" style={{ fontSize: 11 }}>by {note.author?.name || 'Passenger'}</span>
                </div>
                <button
                  className="hwn-like-btn"
                  onClick={() => likeWindowNote(note.id)}
                  aria-label="Vibe with note"
                >
                  <span style={{ color: '#ec4899', fontSize: 12 }}>❤️</span>
                  <span className="mono" style={{ fontSize: 11 }}>{note.likes || 1}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Played Section */}
      <section className="home-recent-section">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 className="t-head" style={{ fontSize: 16 }}>Recently Played</h2>
          <button className="t-label purple" onClick={() => go('music')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            See All
          </button>
        </div>

        <div className="home-recent-carousel">
          {RECENT_TRACKS.map((t) => {
            const isPlayingThis = player.track?.id === t.id && player.playing;
            return (
              <div
                key={t.id}
                className={`home-track-card ${isPlayingThis ? 'is-playing' : ''}`}
                onClick={() => player.play(t)}
              >
                <div className="htc-art-wrap">
                  <img src={t.art} alt={t.title} className="htc-art" />
                  <div className="htc-play-overlay">
                    {isPlayingThis ? <Pause size={18} /> : <Play size={18} />}
                  </div>
                </div>
                <div className="htc-info">
                  <div className="htc-title ellipsis">{t.title}</div>
                  <div className="htc-artist ellipsis">{t.artist}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* "Listen Together" Co-travel Session Hero Banner */}
      <section className="home-listen-together-banner">
        <div className="hlt-bg" />
        <div className="hlt-content">
          <h3 className="hlt-title">Listen Together</h3>
          <p className="hlt-desc">
            Synchronize and enjoy music with nearby friends.
          </p>
          <button
            className="btn btn-primary btn-sm hlt-btn"
            onClick={() => {
              const riya = state.nearby.find((p) => p.name.includes('Riya')) || state.nearby[0];
              if (riya) {
                player.tuneIn(riya);
                toast({ kind: 'tune', title: `Tuned in to ${riya.name}`, text: `Now playing "${riya.nowPlaying?.title || 'I Wanna Be Yours'}" synchronized!` });
              } else {
                go('nearby');
              }
            }}
          >
            Start a Session →
          </button>
        </div>
      </section>
    </div>
  );
}
