import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { socket } from '../lib/socket';
import { presence, useApp } from './AppState';

const PlayerCtx = createContext(null);

class SoundscapeEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.nodes = [];
    this.timer = null;
    this.activeType = 'none';
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.35;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(vol) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime);
    }
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.nodes.forEach((n) => {
      try { n.stop ? n.stop() : n.disconnect(); } catch (e) {}
    });
    this.nodes = [];
    this.activeType = 'none';
  }

  start(type) {
    this.init();
    if (!this.ctx) return;
    if (this.activeType === type) return;
    this.stop();
    this.activeType = type;

    if (type === 'train') {
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const rumbleFilter = this.ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.value = 90;

      const rumbleGain = this.ctx.createGain();
      rumbleGain.gain.value = 0.55;

      whiteNoise.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(this.masterGain);
      whiteNoise.start();
      this.nodes.push(whiteNoise);

      const playClickClack = () => {
        if (!this.ctx || this.activeType !== 'train') return;
        const now = this.ctx.currentTime;
        [0, 0.12, 0.32, 0.44].forEach((offset, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const filter = this.ctx.createBiquadFilter();
          osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(140 + Math.random() * 40, now + offset);
          osc.frequency.exponentialRampToValueAtTime(45, now + offset + 0.08);

          filter.type = 'bandpass';
          filter.frequency.value = 320;

          gain.gain.setValueAtTime(0.35 + (idx % 2 === 0 ? 0.2 : 0), now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.masterGain);

          osc.start(now + offset);
          osc.stop(now + offset + 0.09);
        });
      };

      playClickClack();
      this.timer = setInterval(playClickClack, 1400);
    } else if (type === 'rain') {
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        output[i] = (b0 + b1 + b2) * 0.4;
      }
      const rainSource = this.ctx.createBufferSource();
      rainSource.buffer = noiseBuffer;
      rainSource.loop = true;

      const rainFilter = this.ctx.createBiquadFilter();
      rainFilter.type = 'lowpass';
      rainFilter.frequency.value = 1100;

      const rainGain = this.ctx.createGain();
      rainGain.gain.value = 0.55;

      rainSource.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(this.masterGain);
      rainSource.start();
      this.nodes.push(rainSource);
    } else if (type === 'breeze') {
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
      const windSource = this.ctx.createBufferSource();
      windSource.buffer = noiseBuffer;
      windSource.loop = true;

      const windFilter = this.ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 450;
      windFilter.Q.value = 2.0;

      const windGain = this.ctx.createGain();
      windGain.gain.value = 0.4;

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(this.masterGain);
      windSource.start();
      this.nodes.push(windSource);
    }
  }
}

const engine = new SoundscapeEngine();

export function PlayerProvider({ children }) {
  const { state: app, toast, notifyTuneIn } = useApp();
  const audioRef = useRef(null);
  if (!audioRef.current && typeof Audio !== 'undefined') {
    audioRef.current = new Audio();
    audioRef.current.preload = 'auto';
  }
  const [s, setS] = useState({ track: null, playing: false, time: 0, duration: 30, queue: [], index: -1, tunedTo: null, loading: false });
  const [soundscape, setSoundscape] = useState('none');
  const [soundscapeVol, setSoundscapeVol] = useState(0.35);
  const sRef = useRef(s);
  sRef.current = s;

  const broadcast = useCallback((playing) => {
    const a = audioRef.current;
    const track = sRef.current.track;
    presence.nowPlaying = playing && track ? track : null;
    presence.playingSince = Date.now() - (a?.currentTime || 0) * 1000;
    if (socket.connected) socket.emit('presence', { nowPlaying: presence.nowPlaying, playingSince: presence.playingSince });
  }, []);

  const play = useCallback((track, opts = {}) => {
    const a = audioRef.current;
    if (!a || !track?.preview) return;
    const { queue, offset = 0, tunedTo = null } = opts;
    const cur = sRef.current;
    const q = queue || (cur.queue.some((t) => t.id === track.id) ? cur.queue : [track]);
    const index = Math.max(0, q.findIndex((t) => t.id === track.id));

    if (cur.track?.id === track.id && !opts.restart && offset === 0 && !tunedTo) {
      a.play().catch(() => {});
      return;
    }
    a.src = track.preview;
    const onMeta = () => {
      const d = a.duration || 30;
      if (offset > 0) a.currentTime = offset % d;
      a.removeEventListener('loadedmetadata', onMeta);
    };
    a.addEventListener('loadedmetadata', onMeta);
    setS((p) => ({ ...p, track, queue: q, index, time: 0, tunedTo, loading: true }));
    sRef.current = { ...sRef.current, track, queue: q, index, tunedTo };
    a.play().catch(() => toast({ title: 'Tap play to start', text: 'Your browser blocked autoplay.' }));
  }, [toast]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a || !sRef.current.track) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }, []);

  const next = useCallback(() => {
    const { queue, index } = sRef.current;
    if (index + 1 < queue.length) play(queue[index + 1], { queue });
  }, [play]);

  const prev = useCallback(() => {
    const a = audioRef.current;
    const { queue, index } = sRef.current;
    if (a && a.currentTime > 3) { a.currentTime = 0; return; }
    if (index > 0) play(queue[index - 1], { queue });
  }, [play]);

  const seek = useCallback((frac) => {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    a.currentTime = Math.max(0, Math.min(1, frac)) * a.duration;
    broadcast(!a.paused);
  }, [broadcast]);

  const tuneIn = useCallback((person) => {
    if (!person?.nowPlaying) return;
    const offset = Math.max(0, (Date.now() - person.playingSince) / 1000);
    play(person.nowPlaying, { offset, tunedTo: { id: person.id, name: person.name, hue: person.hue }, restart: true });
    notifyTuneIn(person.id);
    toast({ kind: 'tune', title: `Listening along with ${person.name}`, text: 'Synced to their exact moment', peer: person });
  }, [play, notifyTuneIn, toast]);

  const stopFollowing = useCallback(() => setS((p) => ({ ...p, tunedTo: null })), []);

  /* audio element events */
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return undefined;
    const onTime = () => setS((p) => ({ ...p, time: a.currentTime }));
    const onMeta = () => setS((p) => ({ ...p, duration: a.duration || 30 }));
    const onPlay = () => { setS((p) => ({ ...p, playing: true })); broadcast(true); };
    const onPause = () => { setS((p) => ({ ...p, playing: false })); broadcast(false); };
    const onWaiting = () => setS((p) => ({ ...p, loading: true }));
    const onCanPlay = () => setS((p) => ({ ...p, loading: false }));
    const onEnded = () => {
      const { queue, index, tunedTo } = sRef.current;
      if (tunedTo) return; // follow effect picks up their next track
      if (index + 1 < queue.length) play(queue[index + 1], { queue });
    };
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    a.addEventListener('waiting', onWaiting);
    a.addEventListener('playing', onCanPlay);
    a.addEventListener('canplay', onCanPlay);
    a.addEventListener('ended', onEnded);
    return () => {
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      a.removeEventListener('play', onPlay);
      a.removeEventListener('pause', onPause);
      a.removeEventListener('waiting', onWaiting);
      a.removeEventListener('playing', onCanPlay);
      a.removeEventListener('canplay', onCanPlay);
      a.removeEventListener('ended', onEnded);
    };
  }, [broadcast, play]);

  /* Listen-along: follow the person when their track changes */
  useEffect(() => {
    const { tunedTo, track } = sRef.current;
    if (!tunedTo) return;
    const p = app.nearby.find((x) => x.id === tunedTo.id);
    if (!p) {
      toast({ title: `${tunedTo.name} left your range`, text: 'Listen-along ended. The music keeps playing.' });
      stopFollowing();
      return;
    }
    if (p.nowPlaying && p.nowPlaying.id !== track?.id) {
      play(p.nowPlaying, { offset: (Date.now() - p.playingSince) / 1000, tunedTo, restart: true });
    }
  }, [app.nearby, play, stopFollowing, toast]);

  // Soundscape engine effect
  useEffect(() => {
    if (soundscape === 'none') {
      engine.stop();
    } else {
      engine.start(soundscape);
      engine.setVolume(soundscapeVol);
    }
  }, [soundscape, soundscapeVol]);

  // Synchronized Earphone Session effect
  useEffect(() => {
    if (app.earphoneSession?.active && app.earphoneSession.track) {
      const { track, syncedAt } = app.earphoneSession;
      const offset = syncedAt ? Math.max(0, (Date.now() - syncedAt) / 1000) : 0;
      play(track, { offset, restart: true });
    }
  }, [app.earphoneSession, play]);

  // Media Session — lock-screen controls on phones.
  useEffect(() => {
    if (!('mediaSession' in navigator) || !s.track) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: s.track.title, artist: s.track.artist, album: s.track.album,
      artwork: [{ src: s.track.art, sizes: '600x600', type: 'image/jpeg' }],
    });
    navigator.mediaSession.setActionHandler('play', toggle);
    navigator.mediaSession.setActionHandler('pause', toggle);
    navigator.mediaSession.setActionHandler('nexttrack', next);
    navigator.mediaSession.setActionHandler('previoustrack', prev);
  }, [s.track, toggle, next, prev]);

  const value = useMemo(
    () => ({
      ...s,
      play,
      toggle,
      next,
      prev,
      seek,
      tuneIn,
      stopFollowing,
      soundscape,
      setSoundscape,
      soundscapeVol,
      setSoundscapeVol,
    }),
    [s, play, toggle, next, prev, seek, tuneIn, stopFollowing, soundscape, soundscapeVol]
  );
  return <PlayerCtx.Provider value={value}>{children}</PlayerCtx.Provider>;
}

export const usePlayer = () => useContext(PlayerCtx);
