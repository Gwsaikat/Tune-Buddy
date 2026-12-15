import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { socket } from '../lib/socket';
import { store, uid, FALLBACK_POS } from '../lib/util';

const AppCtx = createContext(null);

// Written by the Player so presence re-sends include the current track on reconnect.
export const presence = { nowPlaying: null, playingSince: 0 };

function initState() {
  const s = store.load();
  const defaultMe = {
    id: 'user-saikat',
    name: 'Saikat',
    handle: '@saikat',
    age: 23,
    work: 'Student & Tech Explorer',
    selfieVerified: true,
    bio: 'Window seat, headphones on. Traveling and finding songs.',
    photos: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80',
    ],
    tastes: ['Indie', 'Lo-Fi', 'Travel', 'Tech', 'Books'],
    stats: { songs: 127, peopleMet: 48, trips: 12 },
  };

  const defaultJourney = {
    mode: 'train',
    code: '12301',
    from: 'Howrah',
    to: 'Kolkata',
    date: 'Today',
    purpose: 'For meeting',
    needs: ['cab', 'stay'],
  };

const DEFAULT_WINDOW_NOTES = [
  {
    id: 'wn-1',
    author: { name: 'Ananya', hue: 280, selfieVerified: true },
    station: 'Howrah Junction, Platform 4',
    text: 'Fog is heavy on the Hooghly bridge tonight. Window down, Yellow on repeat.',
    track: { title: 'Yellow', artist: 'Coldplay', art: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=200&auto=format&fit=crop&q=80', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/bf/19/31/bf19313a-a11c-c76a-5412-dfa6840d216f/mzaf_15783305417936166540.plus.aac.p.m4a' },
    time: '2:15 AM · Passing Train',
    likes: 18,
  },
  {
    id: 'wn-2',
    author: { name: 'Kabir', hue: 45, selfieVerified: true },
    station: 'Bardhaman Junction',
    text: 'Chai vendor at 3 AM. Warm kulhad in one hand, acoustic melodies in the ears.',
    track: { title: 'Choo Lo', artist: 'The Local Train', art: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/4b/36/4f/4b364f3d-55e1-512c-cb07-42f7c001ec6a/mzaf_11306359055877861962.plus.aac.p.m4a' },
    time: '3:40 AM · Night Express',
    likes: 29,
  },
  {
    id: 'wn-3',
    author: { name: 'Meher', hue: 320, selfieVerified: true },
    station: 'Asansol Outer Signal',
    text: 'Rain tapping on the glass. Strangers asleep. Only rhythm keeping company.',
    track: { title: 'Kasoor', artist: 'Prateek Kuhad', art: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&auto=format&fit=crop&q=80', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/33/c7/27/33c7271e-f38b-8219-c063-44ee1f52da3f/mzaf_13506456012461973685.plus.aac.p.m4a' },
    time: '4:10 AM · Berth 24',
    likes: 34,
  },
];

  return {
    me: s.me || defaultMe,
    journey: s.journey || defaultJourney,
    settings: { radius: 20, ghost: false, showDemo: true, ...(s.settings || {}) },
    travelPasses: s.travelPasses !== undefined ? s.travelPasses : 3,
    windowNotes: DEFAULT_WINDOW_NOTES,
    jukebox: [],
    earphoneSession: null,
    soulmateAlert: null,
    dedicateModal: { open: false, peer: null },
    windowNoteModal: false,
    pos: null,
    posSource: 'pending',
    online: false,
    nearby: [],
    plans: [],
    peers: {},
    connections: [],
    convos: {},
    room: { code: null, messages: [] },
    unread: {},
    typing: {},
    incoming: [],
    toasts: [],
    view: 'home',
    activeChat: null,
    personId: null,
    postModalOpen: false,
    filterModalOpen: false,
  };
}

function reducer(state, a) {
  switch (a.type) {
    case 'set':
      return { ...state, ...a.patch };
    case 'settings':
      return { ...state, settings: { ...state.settings, ...a.patch } };
    case 'init':
      return { ...state, convos: a.convos, connections: a.connections, peers: { ...state.peers, ...a.peers }, plans: a.plans };
    case 'travelPasses':
      return { ...state, travelPasses: a.passes };
    case 'windowNotes':
      return { ...state, windowNotes: a.notes };
    case 'windowNoteNew':
      return { ...state, windowNotes: [a.note, ...state.windowNotes.filter((n) => n.id !== a.note.id)] };
    case 'windowNoteLiked':
      return {
        ...state,
        windowNotes: state.windowNotes.map((n) => (n.id === a.id ? { ...n, likes: a.likes } : n)),
      };
    case 'jukebox':
      return { ...state, jukebox: a.queue };
    case 'earphoneSession':
      return { ...state, earphoneSession: a.session };
    case 'soulmateAlert':
      return { ...state, soulmateAlert: a.alert };
    case 'dedicateModal':
      return { ...state, dedicateModal: a.modal };
    case 'windowNoteModal':
      return { ...state, windowNoteModal: a.open };
    case 'nearby': {
      const peers = { ...state.peers };
      for (const p of a.list) peers[p.id] = { id: p.id, name: p.name, hue: p.hue, isBot: p.isBot };
      return { ...state, nearby: a.list, peers };
    }
    case 'dm': {
      const m = a.msg;
      const mine = m.from === state.me?.id;
      const peer = mine ? m.to : m.from;
      const list = state.convos[peer] || [];
      if (list.some((x) => x.id === m.id)) return state;
      const viewing = state.view === 'chats' && state.activeChat === peer;
      const typing = { ...state.typing };
      delete typing[peer];
      return {
        ...state,
        convos: { ...state.convos, [peer]: [...list, m] },
        peers: { ...state.peers, [peer]: mine ? m.toProfile : m.fromProfile },
        unread: !mine && !viewing ? { ...state.unread, [peer]: (state.unread[peer] || 0) + 1 } : state.unread,
        typing,
      };
    }
    case 'typing':
      return { ...state, typing: { ...state.typing, [a.from]: true } };
    case 'untyping': {
      const typing = { ...state.typing };
      delete typing[a.from];
      return { ...state, typing };
    }
    case 'connected':
      return {
        ...state,
        connections: state.connections.includes(a.peer.id) ? state.connections : [...state.connections, a.peer.id],
        peers: { ...state.peers, [a.peer.id]: a.peer },
        incoming: state.incoming.filter((w) => w.from.id !== a.peer.id),
      };
    case 'incoming':
      if (state.incoming.some((w) => w.from.id === a.wave.from.id)) return state;
      return { ...state, incoming: [a.wave, ...state.incoming], peers: { ...state.peers, [a.wave.from.id]: a.wave.from } };
    case 'dropIncoming':
      return { ...state, incoming: state.incoming.filter((w) => w.from.id !== a.id) };
    case 'roomHistory':
      return { ...state, room: { code: a.code, messages: a.messages } };
    case 'roomMsg': {
      if (a.msg.code !== state.room.code && state.room.code) return state;
      const viewing = state.view === 'chats' && state.activeChat === 'room';
      const mine = a.msg.from === state.me?.id;
      return {
        ...state,
        room: { code: a.msg.code, messages: [...state.room.messages, a.msg] },
        unread: !viewing && !mine ? { ...state.unread, room: (state.unread.room || 0) + 1 } : state.unread,
      };
    }
    case 'plans':
      return { ...state, plans: a.plans };
    case 'toast':
      return { ...state, toasts: [...state.toasts, a.toast].slice(-3) };
    case 'dismissToast':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== a.id) };
    case 'openChat': {
      const unread = { ...state.unread };
      delete unread[a.id];
      return { ...state, view: 'chats', activeChat: a.id, unread, personId: null };
    }
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initState);
  const ref = useRef(state);
  ref.current = state;
  const typingTimers = useRef({});

  const toast = useCallback((t) => {
    dispatch({ type: 'toast', toast: { id: uid(), kind: 'info', ...t } });
  }, []);

  /* ---------- persistence ---------- */
  useEffect(() => {
    store.save({
      me: state.me,
      journey: state.journey,
      settings: state.settings,
      travelPasses: state.travelPasses,
    });
  }, [state.me, state.journey, state.settings, state.travelPasses]);

  /* ---------- presence push ---------- */
  const pushPresence = useCallback((extra = {}) => {
    const s = ref.current;
    if (!socket.connected || !s.me) return;
    socket.emit('presence', {
      pos: s.pos,
      journey: s.journey,
      ghost: s.settings.ghost,
      radius: s.settings.radius,
      showDemo: s.settings.showDemo,
      nowPlaying: presence.nowPlaying,
      playingSince: presence.playingSince,
      ...extra,
    });
  }, []);

  /* ---------- socket lifecycle ---------- */
  useEffect(() => {
    if (!state.me) return undefined;

    // Load initial Window Notes & Jukebox from API
    fetch('/api/window-notes')
      .then((r) => r.json())
      .then((d) => {
        if (d?.notes) dispatch({ type: 'windowNotes', notes: d.notes });
      })
      .catch(() => {});

    const coachCode = ref.current.journey?.code || '12301';
    fetch(`/api/jukebox?code=${coachCode}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.queue) dispatch({ type: 'jukebox', queue: d.queue });
      })
      .catch(() => {});

    const onConnect = () => {
      dispatch({ type: 'set', patch: { online: true } });
      socket.emit('hello', { profile: ref.current.me });
      pushPresence();
    };
    const onDisconnect = () => dispatch({ type: 'set', patch: { online: false } });
    const onInit = (d) => dispatch({ type: 'init', ...d });
    const onNearby = (list) => dispatch({ type: 'nearby', list });
    const onDM = (msg) => {
      dispatch({ type: 'dm', msg });
      const s = ref.current;
      if (msg.from !== s.me?.id && !(s.view === 'chats' && s.activeChat === msg.from)) {
        toast({ kind: 'msg', title: msg.fromProfile.name, text: msg.track ? `🎧 ${msg.track.title}` : msg.text, peer: msg.fromProfile, chat: msg.from });
      }
    };
    const onTyping = ({ from }) => {
      dispatch({ type: 'typing', from });
      clearTimeout(typingTimers.current[from]);
      typingTimers.current[from] = setTimeout(() => dispatch({ type: 'untyping', from }), 3000);
    };
    const onIncoming = (wave) => {
      dispatch({ type: 'incoming', wave });
      toast({ kind: 'wave', title: `${wave.from.name} waved at you`, text: wave.track ? `Listening to ${wave.track.title}` : 'Wave back to start chatting', peer: wave.from, wave: wave.from.id });
    };
    const onAccepted = ({ peer }) => {
      dispatch({ type: 'connected', peer });
      toast({ kind: 'go', title: `You & ${peer.name} are connected`, text: 'Chat is unlocked', peer, chat: peer.id });
    };

    // Mixtape Courting: Song Dedication received
    const onSongIncoming = ({ from, track, note }) => {
      toast({
        kind: 'wave',
        title: `🎵 ${from.name} dedicated a song to you`,
        text: `"${track?.title || 'Song'}" · "${note}"`,
        peer: from,
        action: () => dispatch({ type: 'dedicateModal', modal: { open: true, peer: from } }),
      });
    };

    // Recipient vibed back to your dedication
    const onSongVibeBack = ({ peer, track }) => {
      toast({
        kind: 'go',
        title: `✨ ${peer.name} vibed with your song!`,
        text: `"${track?.title || 'Song'}" touched a chord. Chat is unlocked!`,
        peer,
        chat: peer.id,
      });
    };

    // Virtual Earphone Splitter: Received invitation
    const onEarphoneIncoming = ({ from, track }) => {
      toast({
        kind: 'tune',
        title: `🎧 ${from.name} wants to share earphones`,
        text: `Virtual Splitter: Listen to "${track?.title || 'track'}" in sync`,
        peer: from,
        action: () => {
          socket.emit('earphone:accept', { to: from.id, track });
        },
      });
    };

    // Both earphones synced!
    const onEarphoneSynced = ({ peer, track, syncedAt }) => {
      dispatch({
        type: 'earphoneSession',
        session: { active: true, peer, track, syncedAt },
      });
      toast({
        kind: 'go',
        title: `🎧 Earphone Splitter Locked with ${peer.name}!`,
        text: `Ek Earphone Mera, Ek Tera · Synced realtime listening active.`,
        peer,
      });
    };

    // Window Notes Realtime
    const onWindowNoteNew = (note) => {
      dispatch({ type: 'windowNoteNew', note });
    };
    const onWindowNoteLiked = ({ id, likes }) => {
      dispatch({ type: 'windowNoteLiked', id, likes });
    };

    // Compartment Jukebox Realtime
    const onJukeboxUpdate = ({ queue }) => {
      dispatch({ type: 'jukebox', queue });
    };

    const onRoomHistory = ({ code, messages }) => dispatch({ type: 'roomHistory', code, messages });
    const onRoomMsg = (msg) => dispatch({ type: 'roomMsg', msg });
    const onPlans = (plans) => dispatch({ type: 'plans', plans });
    const onPlanJoined = ({ plan, who }) =>
      toast({ kind: 'go', title: `${who.name} joined your plan`, text: plan.title, peer: who, chat: who.id });
    const onTuneIn = ({ from }) =>
      toast({ kind: 'tune', title: `${from.name} tuned in`, text: 'They’re listening along with you', peer: from });

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('init', onInit);
    socket.on('nearby', onNearby);
    socket.on('dm', onDM);
    socket.on('typing', onTyping);
    socket.on('wave:incoming', onIncoming);
    socket.on('wave:accepted', onAccepted);
    socket.on('song:incoming', onSongIncoming);
    socket.on('song:vibeBack', onSongVibeBack);
    socket.on('earphone:incoming', onEarphoneIncoming);
    socket.on('earphone:synced', onEarphoneSynced);
    socket.on('windowNote:new', onWindowNoteNew);
    socket.on('windowNote:liked', onWindowNoteLiked);
    socket.on('jukebox:update', onJukeboxUpdate);
    socket.on('room:history', onRoomHistory);
    socket.on('room:msg', onRoomMsg);
    socket.on('plans', onPlans);
    socket.on('plan:joined', onPlanJoined);
    socket.on('tunein:notify', onTuneIn);
    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('init', onInit);
      socket.off('nearby', onNearby);
      socket.off('dm', onDM);
      socket.off('typing', onTyping);
      socket.off('wave:incoming', onIncoming);
      socket.off('wave:accepted', onAccepted);
      socket.off('song:incoming', onSongIncoming);
      socket.off('song:vibeBack', onSongVibeBack);
      socket.off('earphone:incoming', onEarphoneIncoming);
      socket.off('earphone:synced', onEarphoneSynced);
      socket.off('windowNote:new', onWindowNoteNew);
      socket.off('windowNote:liked', onWindowNoteLiked);
      socket.off('jukebox:update', onJukeboxUpdate);
      socket.off('room:history', onRoomHistory);
      socket.off('room:msg', onRoomMsg);
      socket.off('plans', onPlans);
      socket.off('plan:joined', onPlanJoined);
      socket.off('tunein:notify', onTuneIn);
      socket.disconnect();
    };
  }, [state.me?.id, pushPresence, toast]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- geolocation ---------- */
  useEffect(() => {
    if (!state.me) return undefined;
    let settled = false;
    const useFallback = () => {
      if (settled) return;
      settled = true;
      dispatch({ type: 'set', patch: { pos: FALLBACK_POS, posSource: 'fallback' } });
    };
    const timer = setTimeout(useFallback, 7000);
    if (!('geolocation' in navigator)) { useFallback(); return () => clearTimeout(timer); }
    const id = navigator.geolocation.watchPosition(
      (p) => {
        settled = true;
        clearTimeout(timer);
        dispatch({ type: 'set', patch: { pos: { lat: p.coords.latitude, lng: p.coords.longitude }, posSource: 'gps' } });
      },
      () => { clearTimeout(timer); useFallback(); },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
    return () => { clearTimeout(timer); navigator.geolocation.clearWatch(id); };
  }, [state.me?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-sync presence when anything we broadcast changes.
  useEffect(() => { pushPresence(); }, [state.pos, state.journey, state.settings, pushPresence]);

  // Serendipity "Soulmate Lock" auto-detection
  useEffect(() => {
    if (!state.nearby?.length || !presence.nowPlaying) return;
    const myTrack = presence.nowPlaying;
    const match = state.nearby.find((p) => {
      if (!p.nowPlaying) return false;
      const sameTitle = p.nowPlaying.title.toLowerCase().trim() === myTrack.title.toLowerCase().trim();
      const sameArtist = p.nowPlaying.artist && myTrack.artist && p.nowPlaying.artist.toLowerCase().trim() === myTrack.artist.toLowerCase().trim();
      return sameTitle || sameArtist;
    });

    if (match && (!state.soulmateAlert || state.soulmateAlert.peer.id !== match.id)) {
      dispatch({
        type: 'soulmateAlert',
        alert: { peer: match, track: match.nowPlaying, myTrack },
      });
    }
  }, [state.nearby, state.soulmateAlert]);

  /* ---------- actions ---------- */
  const actions = useMemo(() => ({
    toast,
    dismissToast: (id) => dispatch({ type: 'dismissToast', id }),
    onboard: (me, journey) => dispatch({ type: 'set', patch: { me: { id: uid(), ...me }, journey } }),
    updateMe: (patch) => {
      const me = { ...ref.current.me, ...patch };
      dispatch({ type: 'set', patch: { me } });
      socket.emit('hello', { profile: me });
    },
    setJourney: (journey) => dispatch({ type: 'set', patch: { journey } }),
    arrived: () => {
      socket.emit('arrived');
      dispatch({ type: 'set', patch: { journey: null, room: { code: null, messages: [] } } });
      toast({ kind: 'go', title: 'Welcome to your destination', text: 'Journey details cleared from your profile.' });
    },
    setSettings: (patch) => dispatch({ type: 'settings', patch }),
    go: (view) => dispatch({ type: 'set', patch: { view, personId: null } }),
    openPerson: (id) => dispatch({ type: 'set', patch: { personId: id } }),
    closePerson: () => dispatch({ type: 'set', patch: { personId: null } }),
    openPostModal: () => dispatch({ type: 'set', patch: { postModalOpen: true } }),
    closePostModal: () => dispatch({ type: 'set', patch: { postModalOpen: false } }),
    openFilterModal: () => dispatch({ type: 'set', patch: { filterModalOpen: true } }),
    closeFilterModal: () => dispatch({ type: 'set', patch: { filterModalOpen: false } }),
    openChat: (id) => dispatch({ type: 'openChat', id }),
    closeChat: () => dispatch({ type: 'set', patch: { activeChat: null } }),
    wave: (id) => socket.emit('wave', { to: id }),
    respondWave: (id, accept) => {
      socket.emit('wave:respond', { from: id, accept });
      dispatch({ type: 'dropIncoming', id });
    },

    // 1. Mixtape Courting: Dedicate Song
    openDedicateModal: (peer) => dispatch({ type: 'dedicateModal', modal: { open: true, peer } }),
    closeDedicateModal: () => dispatch({ type: 'dedicateModal', modal: { open: false, peer: null } }),
    dedicateSong: (toId, track, note) => {
      const passes = ref.current.travelPasses;
      if (passes <= 0) {
        toast({
          kind: 'info',
          title: 'Passes Exhausted',
          text: 'Daily travel passes reset tomorrow or at your next boarding station.',
        });
        return false;
      }
      const nextPasses = passes - 1;
      dispatch({ type: 'travelPasses', passes: nextPasses });
      socket.emit('song:dedicate', { to: toId, track, note });
      toast({
        kind: 'go',
        title: '🎵 Song Dedicated!',
        text: `Dedicated "${track?.title}" · 1 Travel Pass used (${nextPasses} left)`,
      });
      return true;
    },

    // 2. Virtual Earphone Splitter
    requestEarphone: (toId, track) => {
      socket.emit('earphone:request', { to: toId, track });
      toast({
        kind: 'tune',
        title: 'Splitter Invite Sent 🎧',
        text: 'Waiting for passenger to plug into the session.',
      });
    },
    acceptEarphone: (toId, track) => {
      socket.emit('earphone:accept', { to: toId, track });
    },
    endEarphoneSession: () => {
      dispatch({ type: 'earphoneSession', session: null });
      toast({ kind: 'info', title: 'Splitter Disconnected', text: 'Returned to solo audio.' });
    },

    // 3. Window Notes
    openWindowNoteModal: () => dispatch({ type: 'windowNoteModal', open: true }),
    closeWindowNoteModal: () => dispatch({ type: 'windowNoteModal', open: false }),
    dropWindowNote: ({ text, station, track }) => {
      socket.emit('windowNote:drop', { text, station, track });
      toast({
        kind: 'go',
        title: '📜 Window Note Dropped!',
        text: `Anchored to ${station || 'this station'}. Passing travelers will hear your vibe.`,
      });
    },
    likeWindowNote: (id) => {
      socket.emit('windowNote:like', { id });
    },

    // 4. Compartment Lounge Jukebox
    voteJukebox: (id) => {
      const code = ref.current.journey?.code || '12301';
      socket.emit('jukebox:vote', { id, code });
      toast({ kind: 'go', title: 'Voted for Coach Vibe! 🎶', text: 'Song pushed up the compartment queue.' });
    },
    addToJukebox: (track) => {
      const code = ref.current.journey?.code || '12301';
      socket.emit('jukebox:add', { track, code });
      toast({ kind: 'go', title: 'Added to Coach Jukebox!', text: `"${track.title}" submitted to passenger lounge.` });
    },

    // 5. Serendipity Soulmate Lock
    dismissSoulmateAlert: () => dispatch({ type: 'soulmateAlert', alert: null }),

    sendDM: (to, text, track) => socket.emit('dm', { to, text, track }),
    sendTyping: (() => {
      let last = 0;
      return (to) => {
        if (Date.now() - last < 1500) return;
        last = Date.now();
        socket.emit('typing', { to });
      };
    })(),
    sendRoom: (text, track) => socket.emit('room:msg', { text, track }),
    createPlan: (p) => socket.emit('plan:create', p),
    joinPlan: (id) => socket.emit('plan:join', { id }),
    leavePlan: (id) => socket.emit('plan:leave', { id }),
    notifyTuneIn: (id) => socket.emit('tunein', { to: id }),
    block: (id) => {
      socket.emit('block', { id });
      dispatch({ type: 'set', patch: { personId: null } });
      toast({ kind: 'info', title: 'Blocked', text: 'They can no longer see or message you.' });
    },
    pushPresence,
    signOut: () => {
      store.clear();
      location.reload();
    },
  }), [toast, pushPresence]);

  const value = useMemo(() => ({ state, ...actions }), [state, actions]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export const useApp = () => useContext(AppCtx);
