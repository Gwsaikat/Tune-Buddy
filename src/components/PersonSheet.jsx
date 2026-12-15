import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Hand, MessageCircle, Headphones, Ban, Flag,
  ShieldCheck, Briefcase, MapPin, Sparkles, Check, X,
  Heart, Shuffle, SkipBack, Play, Pause, SkipForward, Repeat,
  Share2, Users, MoreHorizontal, ArrowLeft
} from 'lucide-react';
import { useApp } from '../state/AppState';
import { usePlayer } from '../state/Player';
import { Art, Button, Equalizer, IconButton, Sheet, RollingNumber, Scrubber } from './ui';
import { fmtDistance, fmtTime, modeOf, needOf } from '../lib/util';

export function PersonSheet() {
  const {
    state,
    closePerson,
    wave,
    openChat,
    block,
    toast,
    openDedicateModal,
    requestEarphone,
    endEarphoneSession,
  } = useApp();
  const player = usePlayer();
  const live = state.nearby.find((p) => p.id === state.personId);
  const last = useRef(null);
  if (live) last.current = live;
  const p = state.personId ? live || last.current : null;

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [waveKey, setWaveKey] = useState(0);
  const [liked, setLiked] = useState(false);

  const connected = p && (p.connected || state.connections.includes(p.id));
  const tuned = p && player.tunedTo?.id === p.id;
  const Mode = p?.journey ? modeOf(p.journey.mode).icon : null;
  const photos = p?.photos?.length ? p.photos : ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80'];
  const tastes = p?.tastes?.length ? p.tastes : ['Indie', 'Arijit Singh', 'Chill', 'Travel', 'Books'];

  const track = p?.nowPlaying || {
    title: 'I Wanna Be Yours',
    artist: 'Arctic Monkeys',
    art: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&auto=format&fit=crop&q=80',
    duration: 184000,
  };

  return (
    <Sheet open={!!state.personId && !!p} onClose={closePerson} id="person-sheet">
      {p && (
        <div className="profile-glass-modal">
          {/* Top Control Bar */}
          <div className="pgm-top-nav">
            <IconButton
              icon={ArrowLeft}
              size="sm"
              variant="ghost"
              label="Back"
              onClick={closePerson}
              className="pgm-back-btn"
            />
            <span className="t-label purple">Profile</span>
            <IconButton
              icon={MoreHorizontal}
              size="sm"
              variant="ghost"
              label="More options"
              onClick={() => toast({ title: 'Safety options', text: 'Verified transit passenger.' })}
              className="pgm-more-btn"
            />
          </div>

          {/* Hero Image Banner with Headphones (Screen 3 in mockup) */}
          <div className="pgm-hero-banner">
            <img
              src={photos[activePhotoIdx] || photos[0]}
              alt={p.name}
              className="pgm-hero-img"
            />
            <div className="pgm-hero-gradient" />

            {/* Selfie Verified Checkmark Badge */}
            {p.selfieVerified && (
              <div className="pgm-selfie-pill">
                <ShieldCheck size={14} strokeWidth={2.4} />
                <span>Selfie Verified</span>
              </div>
            )}

            {/* Mini Photo Dots if 3 photos */}
            {photos.length > 1 && (
              <div className="pgm-photo-dots">
                {photos.slice(0, 3).map((_, idx) => (
                  <button
                    key={idx}
                    className={`pgm-dot ${activePhotoIdx === idx ? 'is-active' : ''}`}
                    onClick={() => setActivePhotoIdx(idx)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* User Headline & Travel Status */}
          <div className="pgm-info-block">
            <div className="pgm-name-row">
              <h1 className="pgm-name">{p.name}</h1>
              <span className="pgm-online-dot" title="Active now" />
            </div>

            <div className="pgm-distance-row">
              <MapPin size={13} className="purple" />
              <span>{fmtDistance(p.distance || 2)} away</span>
              {p.work && <span className="muted">· {p.work}</span>}
            </div>

            {/* Travel Pills Row */}
            <div className="pgm-travel-pills">
              <span className="pgm-pill transport">
                {Mode && <Mode size={13} />}
                <span>On {modeOf(p.journey?.mode || 'train').label} to {p.journey?.to || 'Kolkata'}</span>
              </span>
              {p.journey?.purpose && (
                <span className="pgm-pill purpose">{p.journey.purpose}</span>
              )}
            </div>

            {/* Interest Tags (Indie, Arijit Singh, Chill, Travel, Books) */}
            <div className="pgm-interest-tags">
              {tastes.map((tag) => (
                <span key={tag} className="pgm-tag">{tag}</span>
              ))}
            </div>

            {p.bio && <p className="pgm-bio">{p.bio}</p>}
          </div>

          {/* "Currently Listening" Card (Screen 3 in mockup) */}
          <div className="pgm-listening-card card">
            <div className="pgm-card-label">Currently Listening</div>

            <div className="pgm-track-main">
              <div className="pgm-track-art-wrap">
                <Art track={track} size={54} radius={12} />
                <span className="pgm-spotify-badge">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#1ed760">
                    <circle cx="12" cy="12" r="11" fill="#000" />
                    <path d="M17.5 16.2c-.2.3-.6.4-.9.2-2.5-1.5-5.6-1.8-9.3-1-.4.1-.7-.1-.8-.5-.1-.4.1-.7.5-.8 4.1-.9 7.6-.6 10.3 1.1.4.2.5.6.2 1zm1.2-2.8c-.3.4-.8.5-1.2.3-2.9-1.8-7.3-2.3-10.7-1.3-.5.1-.9-.1-1.1-.6-.1-.5.1-.9.6-1.1 3.9-1.2 8.8-.6 12.1 1.4.4.3.5.9.3 1.3zm.1-2.9c-3.5-2.1-9.2-2.3-12.6-1.2-.5.2-1.1-.1-1.3-.6-.2-.5.1-1.1.6-1.3 3.9-1.2 10.2-1 14.3 1.4.5.3.6 1 .3 1.5-.3.4-1 .6-1.3.2z" fill="#1ed760"/>
                  </svg>
                </span>
              </div>

              <div className="pgm-track-meta">
                <div className="pgm-track-title ellipsis">{track.title}</div>
                <div className="pgm-track-artist ellipsis">{track.artist}</div>
              </div>

              <button
                className={`pgm-heart-btn ${liked ? 'is-liked' : ''}`}
                onClick={() => setLiked(!liked)}
                aria-label="Like track"
              >
                <Heart size={18} fill={liked ? '#ec4899' : 'none'} stroke={liked ? '#ec4899' : 'var(--paper-3)'} />
              </button>
            </div>

            {/* Scrubber & Timestamps */}
            <div className="pgm-scrubber-row">
              <Scrubber
                value={tuned ? player.time : 72}
                max={tuned ? player.duration : 184}
                onSeek={tuned ? player.seek : undefined}
              />
              <div className="pgm-timestamps mono">
                <span>{tuned ? fmtTime(player.time) : '1:12'}</span>
                <span>{tuned ? fmtTime(player.duration) : '3:04'}</span>
              </div>
            </div>

            {/* Playback Controls Row */}
            <div className="pgm-player-controls">
              <IconButton icon={Shuffle} size="sm" variant="ghost" label="Shuffle" />
              <IconButton icon={SkipBack} size="sm" variant="ghost" label="Previous" />
              <button
                className="pgm-play-circle"
                onClick={() => (tuned ? player.toggle() : player.tuneIn(p))}
                aria-label="Play or Pause"
              >
                {tuned && player.playing ? <Pause size={20} /> : <Play size={20} style={{ marginLeft: 2 }} />}
              </button>
              <IconButton icon={SkipForward} size="sm" variant="ghost" label="Next" />
              <IconButton icon={Repeat} size="sm" variant="ghost" label="Repeat" />
            </div>
          </div>

          {/* Co-listening & Action Buttons (Screen 3 in mockup) */}
          <div className="pgm-action-row">
            <button
              className={`pgm-listen-together-btn ${tuned ? 'is-tuned' : ''}`}
              onClick={() => {
                if (tuned) {
                  player.stopFollowing();
                } else {
                  player.tuneIn(p);
                  toast({
                    kind: 'tune',
                    title: `Listening with ${p.name}`,
                    text: `Synchronized audio session active!`,
                  });
                }
              }}
            >
              <Headphones size={18} strokeWidth={2.4} />
              <span>{tuned ? 'Listening Together' : 'Listen Together'}</span>
            </button>

            {/* Virtual Earphone Splitter: Ek Earphone Mera, Ek Tera */}
            <button
              className={`pgm-splitter-btn ${state.earphoneSession?.active && state.earphoneSession?.peer?.id === p.id ? 'is-active' : ''}`}
              title="Share Virtual Earphone Splitter"
              onClick={() => {
                if (state.earphoneSession?.active) {
                  endEarphoneSession();
                } else {
                  requestEarphone(p.id, track);
                }
              }}
            >
              <span>🎧 Splitter</span>
            </button>

            <button
              className="pgm-share-btn"
              title="Share vibe"
              onClick={() => {
                navigator.clipboard?.writeText?.(window.location.href);
                toast({ title: 'Link copied', text: `Shared ${p.name}'s transit profile!` });
              }}
            >
              <Share2 size={16} />
            </button>
          </div>

          {/* Active Earphone Splitter Banner */}
          {state.earphoneSession?.active && state.earphoneSession?.peer?.id === p.id && (
            <div className="pgm-earphone-active-banner">
              <span className="purple">🎧 Ek Earphone Mera, Ek Tera</span>
              <span className="t-sub" style={{ fontSize: 11 }}>Synchronous transit audio stream locked</span>
            </div>
          )}

          {/* Direct Chat or Mixtape Courting Dedication Section */}
          <div className="pgm-connect-section">
            {connected ? (
              <div className="col" style={{ gap: 10 }}>
                <Button
                  id="person-chat-btn"
                  block
                  size="lg"
                  icon={MessageCircle}
                  onClick={() => openChat(p.id)}
                  className="btn-purple-glow"
                >
                  Open Direct Chat with {p.name}
                </Button>
                <Button
                  block
                  size="md"
                  variant="secondary"
                  icon={Headphones}
                  onClick={() => requestEarphone(p.id, track)}
                >
                  🎧 Share Earphone Splitter (Ek Earphone Mera)
                </Button>
              </div>
            ) : (
              <div className="col" style={{ gap: 10 }}>
                {/* Mixtape Courting: 1st contact must be song dedication */}
                <Button
                  id="person-dedicate-btn"
                  block
                  size="lg"
                  icon={Sparkles}
                  onClick={() => openDedicateModal(p)}
                  className="btn-purple-glow"
                >
                  🎵 Dedicate a Song (🪙 {state.travelPasses}/3 Passes)
                </Button>

                {p.waved ? (
                  <Button block size="sm" variant="secondary" disabled>
                    Waved · Waiting for response
                  </Button>
                ) : (
                  <button
                    className="pgm-subtle-wave-btn"
                    onClick={() => {
                      setWaveKey((k) => k + 1);
                      wave(p.id);
                      toast({
                        kind: 'wave',
                        title: `Waved at ${p.name}`,
                        text: 'When they wave back, direct chat unlocks instantly.',
                      });
                    }}
                  >
                    Or send a gentle wave 👋
                  </button>
                )}
              </div>
            )}

            <div className="pgm-safety-footnote">
              <ShieldCheck size={13} />
              <span>Verified traveler. Zero cold DMs allowed · Protected transit safety</span>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  );
}
