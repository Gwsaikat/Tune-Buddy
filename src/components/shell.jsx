import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home, Radar, Ticket, MessageCircle, Disc3, UserRound, Play, Pause, SkipForward, SkipBack,
  Headphones, Hand, Check, Bell, X, Radio, Plus
} from 'lucide-react';
import { useApp } from '../state/AppState';
import { usePlayer } from '../state/Player';
import { Art, Avatar, Button, Equalizer, IconButton, Scrubber, Sheet, spring } from './ui';
import { fmtTime, modeOf } from '../lib/util';

export const NAV = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'nearby', label: 'In range', icon: Radar },
  { id: 'board', label: 'Co-travel', icon: Ticket },
  { id: 'chats', label: 'Chats', icon: MessageCircle },
  { id: 'music', label: 'Music', icon: Disc3 },
  { id: 'me', label: 'Profile', icon: UserRound },
];

export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--mint)" />
      <circle cx="11.5" cy="16" r="3.4" fill="#090a0f" />
      <path d="M17 10.6a7.6 7.6 0 0 1 0 10.8" stroke="#090a0f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M21.2 6.8a13 13 0 0 1 0 18.4" stroke="#090a0f" strokeWidth="2.6" fill="none" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

function useBadge() {
  const { state } = useApp();
  const unread = Object.values(state.unread).reduce((a, b) => a + b, 0);
  return unread + state.incoming.length;
}

export function Sidebar() {
  const { state, go } = useApp();
  const badge = useBadge();
  const j = state.journey;
  const Mode = j ? modeOf(j.mode).icon : null;
  return (
    <aside className="sidebar">
      <div className="brand" onClick={() => go('home')} style={{ cursor: 'pointer' }}>
        <Logo />
        <span className="brand-name">Tune Buddy</span>
      </div>
      <nav className="nav" aria-label="Primary">
        {NAV.map((n) => {
          const active = state.view === n.id;
          return (
            <motion.button
              key={n.id}
              id={`nav-${n.id}`}
              className={`nav-item ${active ? 'is-active' : ''}`}
              onClick={() => go(n.id)}
              whileTap={{ scale: 0.97 }}
              transition={spring}
            >
              {active && <motion.span layoutId="nav-ind" className="nav-ind" transition={spring} />}
              <n.icon size={19} strokeWidth={2.1} />
              <span>{n.label}</span>
              {n.id === 'chats' && badge > 0 && <span className="badge">{badge}</span>}
            </motion.button>
          );
        })}
      </nav>
      <div className="spacer" />
      <button className="side-ticket" onClick={() => go('me')} id="sidebar-journey">
        {j ? (
          <>
            <div className="row" style={{ gap: 8 }}>
              <Mode size={15} className="mint" />
              <span className="t-label" style={{ color: 'var(--mint)' }}>{j.code || modeOf(j.mode).label}</span>
            </div>
            <div className="side-route mono">
              <span className="ellipsis">{(j.from || 'Here').toUpperCase()}</span>
              <span className="mint">→</span>
              <span className="ellipsis">{(j.to || '—').toUpperCase()}</span>
            </div>
            {j.purpose && <div className="t-sub">{j.purpose}</div>}
          </>
        ) : (
          <>
            <span className="t-label">No journey</span>
            <span className="t-sub">Board one to match with co-travellers →</span>
          </>
        )}
      </button>
      <div className="status-row">
        {state.online ? <span className="live-beacon" /> : <span className="live-beacon off" />}
        <span className="t-sub">
          {state.online ? (state.posSource === 'gps' ? 'Live · GPS' : 'Live · Transit Active') : 'Reconnecting…'}
        </span>
        {state.settings.ghost && <span className="tag">Ghost</span>}
      </div>
    </aside>
  );
}

export function TabBar() {
  const { state, go } = useApp();
  const badge = useBadge();

  return (
    <nav className="tabbar" aria-label="Primary">
      {/* 1: Home */}
      <motion.button
        id="tab-home"
        className={`tab ${state.view === 'home' ? 'is-active' : ''}`}
        onClick={() => go('home')}
        whileTap={{ scale: 0.88 }}
        transition={spring}
      >
        <span className="tab-icon">
          {state.view === 'home' && <motion.span layoutId="tab-ind" className="tab-ind" transition={spring} />}
          <Home size={21} strokeWidth={state.view === 'home' ? 2.4 : 2} />
        </span>
        <span className="tab-label">Home</span>
      </motion.button>

      {/* 2: Explore / Near */}
      <motion.button
        id="tab-nearby"
        className={`tab ${state.view === 'nearby' ? 'is-active' : ''}`}
        onClick={() => go('nearby')}
        whileTap={{ scale: 0.88 }}
        transition={spring}
      >
        <span className="tab-icon">
          {state.view === 'nearby' && <motion.span layoutId="tab-ind" className="tab-ind" transition={spring} />}
          <Radar size={21} strokeWidth={state.view === 'nearby' ? 2.4 : 2} />
        </span>
        <span className="tab-label">Explore</span>
      </motion.button>

      {/* 3: Floating Action Plus Button in Center */}
      <motion.button
        id="tab-plus"
        className="tab-center-action-btn"
        onClick={() => go('board')}
        whileTap={{ scale: 0.92 }}
        whileHover={{ scale: 1.05 }}
        transition={spring}
        aria-label="Create Post"
      >
        <Plus size={24} strokeWidth={2.8} />
      </motion.button>

      {/* 4: Chats */}
      <motion.button
        id="tab-chats"
        className={`tab ${state.view === 'chats' ? 'is-active' : ''}`}
        onClick={() => go('chats')}
        whileTap={{ scale: 0.88 }}
        transition={spring}
      >
        <span className="tab-icon">
          {state.view === 'chats' && <motion.span layoutId="tab-ind" className="tab-ind" transition={spring} />}
          <MessageCircle size={21} strokeWidth={state.view === 'chats' ? 2.4 : 2} />
          {badge > 0 && <span className="badge dot">{badge}</span>}
        </span>
        <span className="tab-label">Chats</span>
      </motion.button>

      {/* 5: Library / Route */}
      <motion.button
        id="tab-me"
        className={`tab ${state.view === 'me' ? 'is-active' : ''}`}
        onClick={() => go('me')}
        whileTap={{ scale: 0.88 }}
        transition={spring}
      >
        <span className="tab-icon">
          {state.view === 'me' && <motion.span layoutId="tab-ind" className="tab-ind" transition={spring} />}
          <UserRound size={21} strokeWidth={state.view === 'me' ? 2.4 : 2} />
        </span>
        <span className="tab-label">Profile</span>
      </motion.button>
    </nav>
  );
}

/* ---------------- Player surfaces ---------------- */

export function PlayerPanel({ compact }) {
  const p = usePlayer();
  const { state, openPerson } = useApp();
  const around = state.nearby.filter((x) => x.nowPlaying);
  const sameTrack = p.track ? around.filter((x) => x.nowPlaying.id === p.track.id) : [];

  return (
    <div className="player-panel">
      {p.track ? (
        <>
          <motion.div
            className="pp-art"
            animate={{ scale: p.playing ? 1 : 0.9 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            <Art track={p.track} size={compact ? 300 : 600} radius={16} className="fill" />
          </motion.div>
          <div className="pp-meta">
            <div style={{ minWidth: 0 }}>
              <div className="t-title ellipsis">{p.track.title}</div>
              <div className="t-body ellipsis">{p.track.artist}</div>
            </div>
            <Equalizer playing={p.playing} className="purple" />
          </div>
          <div>
            <Scrubber id="player-scrubber" value={p.time} max={p.duration} onSeek={p.seek} />
            <div className="pp-times mono"><span>{fmtTime(p.time)}</span><span>-{fmtTime(Math.max(0, p.duration - p.time))}</span></div>
          </div>
          <div className="pp-controls">
            <IconButton id="player-prev" icon={SkipBack} variant="ghost" size="lg" label="Previous" onClick={p.prev} />
            <IconButton id="player-toggle" icon={p.playing ? Pause : Play} variant="primary" size="xl" label={p.playing ? 'Pause' : 'Play'} onClick={p.toggle} />
            <IconButton id="player-next" icon={SkipForward} variant="ghost" size="lg" label="Next" onClick={p.next} />
          </div>
          <AnimatePresence>
            {p.tunedTo && (
              <motion.div className="along" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
                <Avatar name={p.tunedTo.name} hue={p.tunedTo.hue} size={28} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="t-label" style={{ color: 'var(--amber)' }}>Listening along</div>
                  <div className="ellipsis" style={{ fontWeight: 600, fontSize: 14 }}>with {p.tunedTo.name}</div>
                </div>
                <Button variant="secondary" size="sm" onClick={p.stopFollowing}>Stop</Button>
              </motion.div>
            )}
          </AnimatePresence>
          {sameTrack.length > 0 && (
            <div className="same-track">
              <div className="stack">
                {sameTrack.slice(0, 4).map((x) => <Avatar key={x.id} name={x.name} hue={x.hue} size={26} />)}
              </div>
              <span className="t-sub"><b style={{ color: 'var(--paper)' }}>{sameTrack.length}</b> nearby hearing this too</span>
            </div>
          )}
        </>
      ) : (
        <div className="pp-empty">
          <Radio size={36} strokeWidth={1.5} />
          <div className="t-head">Nothing playing</div>
          <div className="t-sub">Tune into someone around you, or pick a track in Music.</div>
        </div>
      )}

      {!compact && around.length > 0 && (
        <div className="around">
          <div className="t-label" style={{ marginBottom: 10 }}>Playing around you</div>
          {around.slice(0, 5).map((x) => (
            <div key={x.id} className="around-row">
              <button className="around-hit" onClick={() => openPerson(x.id)}>
                <Art track={x.nowPlaying} size={38} radius={8} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="ellipsis" style={{ fontWeight: 600, fontSize: 13.5 }}>{x.nowPlaying.title}</div>
                  <div className="t-sub ellipsis">{x.name} · {x.nowPlaying.artist}</div>
                </div>
              </button>
              <IconButton
                icon={Headphones}
                size="sm"
                label={`Tune in to ${x.name}`}
                variant={p.tunedTo?.id === x.id ? 'primary' : undefined}
                onClick={() => p.tuneIn(x)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function NowPlayingRail() {
  return (
    <aside className="rail" aria-label="Now playing">
      <div className="t-label" style={{ padding: '22px 24px 0' }}>Now playing</div>
      <div className="rail-body"><PlayerPanel /></div>
    </aside>
  );
}

export function MiniPlayer() {
  const p = usePlayer();
  const [open, setOpen] = useState(false);
  if (!p.track) return null;
  const frac = p.duration ? p.time / p.duration : 0;
  return (
    <>
      <motion.div className="mini" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring}>
        <div className="mini-progress" style={{ transform: `scaleX(${frac})` }} />
        <button className="mini-hit" onClick={() => setOpen(true)} id="mini-player-open">
          <Art track={p.track} size={42} radius={9} />
          <div style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
            <div className="ellipsis" style={{ fontWeight: 650, fontSize: 14 }}>{p.track.title}</div>
            <div className="t-sub ellipsis">
              {p.tunedTo ? <span className="amber">Along with {p.tunedTo.name}</span> : p.track.artist}
            </div>
          </div>
        </button>
        <IconButton id="mini-toggle" icon={p.playing ? Pause : Play} variant="ghost" label={p.playing ? 'Pause' : 'Play'} onClick={p.toggle} iconSize={22} />
        <IconButton id="mini-next" icon={SkipForward} variant="ghost" label="Next" onClick={p.next} />
      </motion.div>
      <Sheet open={open} onClose={() => setOpen(false)} id="full-player">
        <PlayerPanel compact />
      </Sheet>
    </>
  );
}

/* ---------------- Toasts (station announcements) ---------------- */

const TOAST_ICON = { msg: MessageCircle, wave: Hand, go: Check, tune: Headphones, info: Bell };

function ToastItem({ t }) {
  const { dismissToast, openChat, respondWave } = useApp();
  useEffect(() => {
    const id = setTimeout(() => dismissToast(t.id), t.wave ? 7000 : 4200);
    return () => clearTimeout(id);
  }, [t.id, t.wave, dismissToast]);
  const Icon = TOAST_ICON[t.kind] || Bell;
  return (
    <motion.div
      layout
      className="toast"
      initial={{ opacity: 0, y: -24, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.96, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      onClick={() => { if (t.chat) { openChat(t.chat); dismissToast(t.id); } }}
      style={{ cursor: t.chat ? 'pointer' : 'default' }}
    >
      {t.peer ? <Avatar name={t.peer.name} hue={t.peer.hue} size={36} /> : (
        <span className={`toast-icon ${t.kind === 'go' ? 'go' : ''}`}><Icon size={18} /></span>
      )}
      <div className="toast-body">
        <div className="toast-title ellipsis">{t.title}</div>
        {t.text && <div className="toast-text ellipsis">{t.text}</div>}
      </div>
      {t.wave ? (
        <Button size="sm" variant="primary" icon={Hand} onClick={(e) => { e.stopPropagation(); respondWave(t.wave, true); dismissToast(t.id); }}>
          Wave back
        </Button>
      ) : (
        <IconButton icon={X} size="sm" variant="ghost" label="Dismiss" onClick={(e) => { e.stopPropagation(); dismissToast(t.id); }} />
      )}
    </motion.div>
  );
}

export function Toasts() {
  const { state } = useApp();
  return (
    <div className="toasts" aria-live="polite">
      <AnimatePresence initial={false}>
        {state.toasts.map((t) => <ToastItem key={t.id} t={t} />)}
      </AnimatePresence>
    </div>
  );
}
