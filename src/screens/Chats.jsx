import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft, Send, Music2, Hand, Users, MessageCircle, Play, Pause,
  Phone, Plus, Mic, Sparkles
} from 'lucide-react';
import { useApp } from '../state/AppState';
import { usePlayer } from '../state/Player';
import { Art, Avatar, Button, Empty, Equalizer, IconButton, spring } from '../components/ui';
import { fmtClock, modeOf } from '../lib/util';

function PinnedTrackBanner({ track }) {
  const player = usePlayer();
  const isPlaying = player.track?.id === track.id && player.playing;

  return (
    <div className="chat-pinned-track-card card">
      <div className="cptc-eq">
        <Equalizer playing={isPlaying} className="purple" />
      </div>

      <div className="cptc-meta">
        <div className="cptc-title ellipsis">{track.title}</div>
        <div className="cptc-artist ellipsis">{track.artist}</div>
      </div>

      <span className="cptc-spotify-badge">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="#1ed760">
          <circle cx="12" cy="12" r="11" fill="#000" />
          <path d="M17.5 16.2c-.2.3-.6.4-.9.2-2.5-1.5-5.6-1.8-9.3-1-.4.1-.7-.1-.8-.5-.1-.4.1-.7.5-.8 4.1-.9 7.6-.6 10.3 1.1.4.2.5.6.2 1zm1.2-2.8c-.3.4-.8.5-1.2.3-2.9-1.8-7.3-2.3-10.7-1.3-.5.1-.9-.1-1.1-.6-.1-.5.1-.9.6-1.1 3.9-1.2 8.8-.6 12.1 1.4.4.3.5.9.3 1.3zm.1-2.9c-3.5-2.1-9.2-2.3-12.6-1.2-.5.2-1.1-.1-1.3-.6-.2-.5.1-1.1.6-1.3 3.9-1.2 10.2-1 14.3 1.4.5.3.6 1 .3 1.5-.3.4-1 .6-1.3.2z" fill="#1ed760"/>
        </svg>
      </span>

      <button
        className="cptc-play-btn"
        onClick={() => (isPlaying ? player.toggle() : player.play(track))}
        aria-label="Play song"
      >
        {isPlaying ? <Pause size={14} fill="#090a0f" /> : <Play size={14} fill="#090a0f" style={{ marginLeft: 1 }} />}
      </button>
    </div>
  );
}

function Thread({ peerId }) {
  const {
    state,
    sendDM,
    sendRoom,
    sendTyping,
    closeChat,
    openPerson,
    toast,
    voteJukebox,
    addToJukebox,
    requestEarphone,
    endEarphoneSession,
  } = useApp();
  const player = usePlayer();
  const [text, setText] = useState('');
  const endRef = useRef(null);
  const isRoom = peerId === 'room';
  const peer = isRoom ? null : state.peers[peerId];
  const msgs = isRoom ? state.room.messages : state.convos[peerId] || [];
  const live = !isRoom && state.nearby.find((p) => p.id === peerId);
  const j = state.journey;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs.length, state.typing[peerId]]);

  const send = (track) => {
    const t = text.trim();
    if (!t && !track) return;
    if (isRoom) sendRoom(track ? '' : t, track || null);
    else sendDM(peerId, track ? '' : t, track || null);
    if (!track) setText('');
  };

  const pinnedTrack = live?.nowPlaying || {
    id: 'arctic-i-wanna-be-yours',
    title: 'I Wanna Be Yours',
    artist: 'Arctic Monkeys',
    art: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&auto=format&fit=crop&q=80',
  };

  return (
    <div className="thread">
      {/* Thread Header matching Screen 4 in mockup */}
      <header className="thread-head">
        <IconButton icon={ChevronLeft} variant="ghost" label="Back" className="back-btn" onClick={closeChat} />

        <div
          className="thread-user-info row"
          style={{ gap: 10, flex: 1, cursor: 'pointer' }}
          onClick={() => !isRoom && live && openPerson(peerId)}
        >
          {isRoom ? (
            <span className="room-icon"><Users size={18} /></span>
          ) : (
            <div className="thread-avatar-wrap">
              <Avatar name={peer?.name} hue={peer?.hue} size={40} />
              <span className="thread-online-dot" />
            </div>
          )}

          <div style={{ minWidth: 0 }}>
            <div className="t-head ellipsis">{isRoom ? `Coach room · ${j?.code || ''}` : peer?.name}</div>
            <div className="t-sub ellipsis" style={{ fontSize: 12 }}>
              {isRoom
                ? `Everyone on ${modeOf(j?.mode).label.toLowerCase()} ${j?.code}`
                : 'Online · 2 m away'}
            </div>
          </div>
        </div>

        {/* Audio Call & Earphone Splitter Icons */}
        <div className="row" style={{ gap: 4, alignItems: 'center' }}>
          {!isRoom && (
            <IconButton
              icon={Headphones}
              variant="ghost"
              size="sm"
              label="Virtual Earphone Splitter"
              className={state.earphoneSession?.active ? 'purple' : ''}
              onClick={() => {
                if (state.earphoneSession?.active) {
                  endEarphoneSession();
                } else {
                  requestEarphone(peerId, pinnedTrack);
                }
              }}
            />
          )}
          <IconButton
            icon={Phone}
            variant="ghost"
            size="sm"
            label="Audio Call"
            onClick={() => toast({ title: 'Calling...', text: 'Transit audio sync calling.' })}
          />
        </div>
      </header>

      {/* Coach Room Shared Jukebox Widget */}
      {isRoom && state.jukebox?.length > 0 && (
        <div className="coach-jukebox-widget card">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div className="row" style={{ gap: 6, alignItems: 'center' }}>
              <span className="purple" style={{ fontSize: 14 }}>📻</span>
              <span className="t-label purple">Compartment Jukebox · Live Passenger Queue</span>
            </div>
            <button
              className="t-sub purple"
              style={{ fontSize: 11, background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => {
                if (player.track) addToJukebox(player.track);
                else toast({ title: 'Play a song', text: 'Play a song in the Music tab to submit it to the coach jukebox.' });
              }}
            >
              + Queue Song
            </button>
          </div>

          <div className="cjw-queue">
            {state.jukebox.map((item, idx) => (
              <div key={item.id} className={`cjw-item ${idx === 0 ? 'is-lead' : ''}`}>
                <span className="cjw-rank mono">#{idx + 1}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="ellipsis" style={{ fontWeight: 600, fontSize: 13 }}>{item.title}</div>
                  <div className="t-sub ellipsis" style={{ fontSize: 11 }}>{item.artist} · queued by {item.queuedBy}</div>
                </div>
                <button
                  className="cjw-vote-btn"
                  onClick={() => voteJukebox(item.id)}
                  title="Upvote song for coach"
                >
                  <span>▲</span>
                  <span className="mono">{item.votes}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pinned Shared Track Card (Screen 4 in mockup) */}
      {!isRoom && <PinnedTrackBanner track={pinnedTrack} />}

      {/* Messages Feed */}
      <div className="msgs">
        {msgs.length === 0 && (
          <div className="empty" style={{ padding: 32 }}>
            <Hand size={32} strokeWidth={1.5} />
            <div className="t-sub">
              {isRoom ? 'Say hi to your co-passengers.' : 'You both connected. Say hi and share what song you’re on!'}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {msgs.map((m, i) => {
            const mine = m.from === state.me.id;
            const prev = msgs[i - 1];
            const showName = isRoom && !mine && prev?.from !== m.from;
            return (
              <motion.div
                key={m.id}
                className={`msg ${mine ? 'mine' : ''}`}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                style={{ transformOrigin: mine ? 'bottom right' : 'bottom left' }}
              >
                {showName && <span className="msg-name">{m.fromProfile?.name}</span>}
                <div className="bubble">
                  {m.text && <span>{m.text}</span>}
                </div>
                {(!msgs[i + 1] || msgs[i + 1].from !== m.from) && (
                  <span className="msg-time mono">{fmtClock(m.at)}</span>
                )}
              </motion.div>
            );
          })}
          {state.typing[peerId] && (
            <motion.div key="typing" className="msg" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="bubble typing"><i /><i /><i /></div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      {/* Message Composer matching Screen 4 in mockup */}
      <form className="composer-v2" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <button
          type="button"
          className="composer-plus-btn"
          title="Share song or photo"
          onClick={() => {
            if (player.track) send(player.track);
            else toast({ title: 'Pick a song', text: 'Play a song in the Music tab to share it in chat!' });
          }}
        >
          <Plus size={20} />
        </button>

        <input
          id="chat-input"
          className="composer-input"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => { setText(e.target.value); if (!isRoom) sendTyping(peerId); }}
          autoComplete="off"
        />

        <button
          type="submit"
          className="composer-send-btn"
          aria-label="Send"
        >
          {text.trim() ? <Send size={18} /> : <Mic size={18} />}
        </button>
      </form>
    </div>
  );
}

export default function Chats() {
  const { state, openChat, respondWave } = useApp();
  const active = state.activeChat;

  const peers = Object.keys(state.convos)
    .concat(state.connections.filter((id) => !state.convos[id]))
    .map((id) => ({ id, profile: state.peers[id], last: (state.convos[id] || []).at(-1) }))
    .sort((a, b) => (b.last?.at || 0) - (a.last?.at || 0));

  const lastRoom = state.room.messages.at(-1);

  return (
    <div className={`screen chats ${active ? 'has-active' : ''}`}>
      <div className="chat-list">
        <header className="screen-head" style={{ marginBottom: 12 }}>
          <h1 className="t-large">Chats</h1>
        </header>

        <AnimatePresence>
          {state.incoming.map((w) => (
            <motion.div key={w.from.id} className="wave-req" layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, marginBottom: 0 }}>
              <Avatar name={w.from.name} hue={w.from.hue} size={42} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 650 }}>{w.from.name} waved 👋</div>
                <div className="t-sub ellipsis">{w.track ? `Listening to ${w.track.title}` : w.journey?.to ? `Heading to ${w.journey.to}` : 'Wants to connect'}</div>
              </div>
              <Button size="sm" variant="secondary" onClick={() => respondWave(w.from.id, false)}>Later</Button>
              <Button size="sm" icon={Hand} onClick={() => respondWave(w.from.id, true)}>Wave</Button>
            </motion.div>
          ))}
        </AnimatePresence>

        <ul className="convos">
          {state.journey?.code && (
            <li>
              <button id="chat-room" className={`convo ${active === 'room' ? 'is-active' : ''}`} onClick={() => openChat('room')}>
                <span className="room-icon lg"><Users size={20} /></span>
                <div className="convo-main">
                  <div className="row" style={{ gap: 8 }}>
                    <span className="convo-name">Coach room</span>
                    <span className="tag purple">{state.journey.code}</span>
                  </div>
                  <div className="t-sub ellipsis">{lastRoom ? `${lastRoom.fromProfile?.name}: ${lastRoom.text || '🎧 shared a track'}` : 'Group chat for everyone on your ride'}</div>
                </div>
                {state.unread.room > 0 && <span className="badge">{state.unread.room}</span>}
              </button>
            </li>
          )}
          {peers.map(({ id, profile, last }) => (
            <li key={id}>
              <button id={`chat-${id}`} className={`convo ${active === id ? 'is-active' : ''}`} onClick={() => openChat(id)}>
                <Avatar name={profile?.name} hue={profile?.hue} size={46} online={state.nearby.some((p) => p.id === id)} />
                <div className="convo-main">
                  <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
                    <span className="convo-name">{profile?.name || 'Traveller'}</span>
                    {last && <span className="t-sub mono" style={{ fontSize: 11 }}>{fmtClock(last.at)}</span>}
                  </div>
                  <div className="t-sub ellipsis">
                    {state.typing[id] ? <span className="purple">typing…</span> : last ? (last.track ? `🎧 ${last.track.title}` : last.text) : 'Connected — say hi'}
                  </div>
                </div>
                {state.unread[id] > 0 && <span className="badge">{state.unread[id]}</span>}
              </button>
            </li>
          ))}
        </ul>

        {peers.length === 0 && !state.journey?.code && state.incoming.length === 0 && (
          <Empty icon={MessageCircle} title="No chats yet">Wave at someone in range. When they wave back, chat opens here.</Empty>
        )}
      </div>

      <div className="chat-pane">
        {active ? <Thread key={active} peerId={active} /> : (
          <Empty icon={MessageCircle} title="Pick a conversation">Messages, shared songs and your coach room live here.</Empty>
        )}
      </div>
    </div>
  );
}
