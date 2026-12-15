// Tune Buddy — realtime presence server (Express + Socket.io)
// In-memory only: perfect for a prototype, swap for Redis/Postgres later.

import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { catalog, loadCatalog, itunesSearch } from './catalog.js';
import { BOTS, botReply, OPENERS, ROOM_LINES, pick, areasFor } from './bots.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

/* ------------------------------------------------------------------ */
/* HTTP                                                                */
/* ------------------------------------------------------------------ */
const app = express();
app.use(cors());
app.use(express.json());

const searchCache = new Map();
app.get('/api/search', async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 80);
  if (!q) return res.json({ tracks: [] });
  if (searchCache.has(q)) return res.json({ tracks: searchCache.get(q) });
  try {
    const tracks = await itunesSearch(q, 30);
    searchCache.set(q, tracks);
    res.json({ tracks });
  } catch {
    res.status(502).json({ tracks: [], error: 'search_failed' });
  }
});
app.get('/api/trending', (_req, res) => res.json({ tracks: catalog }));
app.get('/api/health', (_req, res) => res.json({ ok: true, users: users.size }));

const lyricsCache = new Map();
app.get('/api/lyrics', async (req, res) => {
  const track = String(req.query.track || '').trim();
  const artist = String(req.query.artist || '').trim();
  if (!track) return res.json({ plainLyrics: null, syncedLyrics: null });
  const key = `${track.toLowerCase()}|${artist.toLowerCase()}`;
  if (lyricsCache.has(key)) return res.json(lyricsCache.get(key));

  try {
    const url = `https://lrclib.net/api/get?track_name=${encodeURIComponent(track)}&artist_name=${encodeURIComponent(artist)}`;
    const resp = await fetch(url, { headers: { 'User-Agent': 'TuneBuddy/1.0 (transit-music-app)' } });
    if (resp.ok) {
      const data = await resp.json();
      const result = {
        plainLyrics: data.plainLyrics || null,
        syncedLyrics: data.syncedLyrics || null,
        instrumental: !!data.instrumental,
      };
      lyricsCache.set(key, result);
      return res.json(result);
    }
  } catch (err) {
    // fallback
  }
  res.json({ plainLyrics: null, syncedLyrics: null });
});

const geoCache = new Map();
app.get('/api/transit-detect', async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return res.json({ place: 'Station / Transit', mode: 'train', detected: false });
  }

  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  if (geoCache.has(cacheKey)) return res.json(geoCache.get(cacheKey));

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'TuneBuddyApp/1.0 (transit-music-discovery)' },
    });
    if (!resp.ok) throw new Error(`OSM ${resp.status}`);
    const data = await resp.json();
    const addr = data.address || {};
    
    let mode = 'place';
    let place = data.name || addr.railway || addr.station || addr.road || addr.suburb || 'Transit Node';

    if (addr.railway || (data.name && /station|junction|terminal|rail/i.test(data.name))) {
      mode = 'train';
      place = data.name || `${addr.railway || 'Railway'} Station`;
    } else if (addr.station || /metro|subway/i.test(data.name || '')) {
      mode = 'metro';
      place = data.name || 'Metro Transit';
    } else if (addr.aeroway || /airport|terminal/i.test(data.name || '')) {
      mode = 'flight';
      place = data.name || 'Airport Terminal';
    } else if (addr.road || addr.highway) {
      mode = 'bus';
      place = addr.road || 'Road / Commute';
    }

    const result = {
      detected: true,
      mode,
      place,
      city: addr.city || addr.state_district || addr.state || 'City',
      displayName: data.display_name || '',
    };
    geoCache.set(cacheKey, result);
    res.json(result);
  } catch {
    res.json({
      detected: false,
      mode: 'train',
      place: 'Howrah Railway Terminal',
      city: 'Kolkata',
    });
  }
});

const windowNotes = [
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
    author: { name: 'Riya', hue: 160, selfieVerified: true },
    station: 'Asansol Jn · Mile 218',
    text: 'College semester starts tomorrow. Window seat breeze makes leaving bittersweet.',
    track: { title: 'I Wanna Be Yours', artist: 'Arctic Monkeys', art: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=200&auto=format&fit=crop&q=80', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/bf/19/31/bf19313a-a11c-c76a-5412-dfa6840d216f/mzaf_15783305417936166540.plus.aac.p.m4a' },
    time: 'Yesterday · Coach B4',
    likes: 42,
  },
];

const coachJukebox = new Map();
coachJukebox.set('12301', [
  { id: 'jb-1', title: 'I Wanna Be Yours', artist: 'Arctic Monkeys', votes: 7, queuedBy: 'Riya', art: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=160&auto=format&fit=crop&q=80', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/bf/19/31/bf19313a-a11c-c76a-5412-dfa6840d216f/mzaf_15783305417936166540.plus.aac.p.m4a' },
  { id: 'jb-2', title: 'Blinding Lights', artist: 'The Weeknd', votes: 5, queuedBy: 'Aman', art: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=160&auto=format&fit=crop&q=80', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/1f/26/63/1f26639c-5a9e-055a-e999-52d3a39e7cfa/mzaf_10339994645255479491.plus.aac.p.m4a' },
  { id: 'jb-3', title: 'Maan Meri Jaan', artist: 'King', votes: 4, queuedBy: 'Meher', art: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=160&auto=format&fit=crop&q=80', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/4b/36/4f/4b364f3d-55e1-512c-cb07-42f7c001ec6a/mzaf_11306359055877861962.plus.aac.p.m4a' },
]);

app.get('/api/window-notes', (_req, res) => res.json({ notes: windowNotes }));
app.get('/api/jukebox', (req, res) => {
  const code = normCode(req.query.code || '12301');
  res.json({ queue: coachJukebox.get(code) || [] });
});

const dist = path.resolve(__dirname, '../dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api|\/socket\.io).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const http = createServer(app);
const io = new Server(http, { cors: { origin: '*' } });

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */
const users = new Map();       // uid -> user
const connections = new Set(); // "a|b" pairs that mutually waved
const pending = new Set();     // "from>to" outgoing waves
const convos = new Map();      // "a|b" -> messages
const rooms = new Map();       // vehicle code -> messages
const plans = new Map();       // id -> plan
const blocks = new Map();      // uid -> Set(uid)
const botState = new Map();    // botId -> { track, since }
const seededCities = new Set();

app.get('/api/plans', (_req, res) => res.json({ plans: Array.from(plans.values()) }));

const pairKey = (a, b) => [a, b].sort().join('|');
const normCode = (s = '') => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
const eqCity = (a = '', b = '') => a.trim().toLowerCase() === b.trim().toLowerCase();
const uid = () => Math.random().toString(36).slice(2, 10);
const botById = (id) => BOTS.find((b) => b.id === id);
const SPOTS = ['Platform 4', 'Waiting lounge', 'Food court', 'Ticket counter'];
const NEED_LABEL = { stay: 'a stay', cab: 'a cab', food: 'a food buddy', explore: 'to explore' };

function emitTo(id, ev, data) {
  const u = users.get(id);
  if (u?.socketId) io.to(u.socketId).emit(ev, data);
}
function isBlocked(a, b) {
  return blocks.get(a)?.has(b) || blocks.get(b)?.has(a);
}
function profileOf(id) {
  const u = users.get(id);
  if (u) return { id: u.id, name: u.name, hue: u.hue, work: u.work || '', selfieVerified: !!u.selfieVerified, photos: u.photos || [], isBot: false };
  const b = botById(id);
  if (b) return { id: b.id, name: b.name, hue: b.hue, work: b.work || '', selfieVerified: !!b.selfieVerified, photos: b.photos || [], isBot: true };
  return { id, name: 'Traveller', hue: 270, isBot: false, work: '', selfieVerified: false, photos: [] };
}

/* ------------------------------------------------------------------ */
/* Geometry + matching                                                 */
/* ------------------------------------------------------------------ */
const toRad = (x) => (x * Math.PI) / 180;
function distM(a, b) {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
function bearingDeg(a, b) {
  const y = Math.sin(toRad(b.lng - a.lng)) * Math.cos(toRad(b.lat));
  const x = Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) -
    Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(toRad(b.lng - a.lng));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
function hashAngle(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

function computeMatch(viewer, other, sameVehicle) {
  let score = 0;
  const reasons = [];
  const vj = viewer.journey || {};
  const oj = other.journey || {};
  if (sameVehicle) { score += 30; reasons.push('Same ride'); }
  if (vj.to && oj.to && eqCity(vj.to, oj.to)) { score += 25; reasons.push(`Both → ${oj.to}`); }
  const shared = (vj.needs || []).filter((n) => (oj.needs || []).includes(n));
  if (shared.length) {
    score += 8 * shared.length;
    reasons.push(`Both need ${shared.map((n) => NEED_LABEL[n] || n).join(' & ')}`);
  }
  if (vj.purpose && oj.purpose && vj.purpose === oj.purpose) { score += 8; reasons.push(`Both: ${oj.purpose}`); }
  const a = viewer.nowPlaying;
  const b = other.nowPlaying;
  if (a && b) {
    if (a.id === b.id) { score += 25; reasons.unshift('Same song right now'); }
    else if (a.artist === b.artist) { score += 14; reasons.push(`Both on ${b.artist}`); }
    else if (a.genre === b.genre) { score += 6; reasons.push(`Both into ${b.genre}`); }
  }
  const vt = (viewer.tastes || []).map((t) => t.toLowerCase());
  const common = (other.tastes || []).filter((t) => vt.includes(t.toLowerCase()));
  if (common.length) { score += 6 * common.length; reasons.push(`Both like ${common[0]}`); }
  return { score: Math.min(99, Math.round(score)), reasons: reasons.slice(0, 4) };
}

function botView(bot, viewer, i) {
  const vj = viewer.journey;
  const st = botState.get(bot.id) || {};
  const sameVehicle = bot.sameVehicle && !!vj?.code;
  const vLat = viewer.pos?.lat || 22.5839;
  const vLng = viewer.pos?.lng || 88.3428;
  const botLat = vLat + (bot.offset.dy / 111000);
  const botLng = vLng + (bot.offset.dx / (111000 * Math.cos((vLat * Math.PI) / 180)));
  return {
    id: bot.id, name: bot.name, hue: bot.hue, bio: bot.bio, age: bot.age, tastes: bot.tastes,
    work: bot.work, selfieVerified: bot.selfieVerified, photos: bot.photos,
    pos: { lat: botLat, lng: botLng },
    isBot: true,
    journey: {
      mode: sameVehicle ? vj.mode : 'place',
      code: sameVehicle ? vj.code : '',
      from: vj?.from || '',
      to: bot.dest === 'same' && vj?.to ? vj.to : bot.ownDest || 'Kolkata',
      purpose: bot.purpose,
      needs: bot.needs,
    },
    spot: sameVehicle ? null : SPOTS[i % SPOTS.length],
    nowPlaying: st.track || null,
    playingSince: st.since || 0,
    sameVehicle,
  };
}

function personFor(viewer, o, extra) {
  const k = pairKey(viewer.id, o.id);
  return {
    id: o.id, name: o.name, hue: o.hue, bio: o.bio || '', age: o.age || null, tastes: o.tastes || [],
    work: o.work || '', selfieVerified: !!o.selfieVerified, photos: o.photos || [],
    pos: o.pos || null,
    isBot: !!o.isBot,
    journey: o.journey || null,
    spot: o.spot || null,
    nowPlaying: o.nowPlaying || null,
    playingSince: o.playingSince || 0,
    ...extra,
    match: computeMatch(viewer, o, extra.sameVehicle),
    connected: connections.has(k),
    waved: pending.has(`${viewer.id}>${o.id}`),
  };
}

function computeNearby(viewer) {
  if (!viewer.pos) return [];
  const out = [];
  const myCode = normCode(viewer.journey?.code);
  for (const o of users.values()) {
    if (o.id === viewer.id || !o.online || o.ghost || !o.pos || isBlocked(viewer.id, o.id)) continue;
    const d = distM(viewer.pos, o.pos);
    const sameVehicle = !!myCode && myCode === normCode(o.journey?.code);
    if (d > viewer.radius && !sameVehicle) continue;
    out.push(personFor(viewer, o, {
      distance: d,
      bearing: d < 1 ? hashAngle(o.id) : bearingDeg(viewer.pos, o.pos),
      sameVehicle,
    }));
  }
  if (viewer.showDemo) {
    BOTS.forEach((bot, i) => {
      if (isBlocked(viewer.id, bot.id)) return;
      const view = botView(bot, viewer, i);
      const d = Math.hypot(bot.offset.dx, bot.offset.dy);
      if (d > viewer.radius && !view.sameVehicle) return;
      const bearing = ((Math.atan2(bot.offset.dx, bot.offset.dy) * 180) / Math.PI + 360) % 360;
      out.push(personFor(viewer, view, { distance: d, bearing, sameVehicle: view.sameVehicle }));
    });
  }
  return out.sort((a, b) => a.distance - b.distance);
}

/* ------------------------------------------------------------------ */
/* Bots: music rotation, plans, chat                                   */
/* ------------------------------------------------------------------ */
function rotateBots(force = false) {
  if (!catalog.length) return;
  const now = Date.now();
  for (const b of BOTS) {
    const st = botState.get(b.id);
    if (force || !st || now - st.since > 60000) {
      const matched = b.trackTitle ? catalog.find((c) => c.title.toLowerCase().includes(b.trackTitle.toLowerCase())) : null;
      const track = matched || pick(catalog);
      botState.set(b.id, { track, since: force ? now - Math.random() * 20000 : now });
    }
  }
}

function seedCityPlans(city) {
  const key = city.trim().toLowerCase();
  if (!key || seededCities.has(key)) return;
  seededCities.add(key);
  const [a1, a2, a3] = areasFor(city);
  const mk = (botId, p) => {
    const b = botById(botId);
    if (!b) return;
    const id = uid();
    plans.set(id, {
      id, city, createdAt: Date.now(), isDemo: true,
      author: profileOf(b.id), members: [profileOf(b.id)], ...p,
    });
  };
  mk('bot-aman', { type: 'cab', title: `Cab from station → ${a1}`, area: a1, when: 'On arrival', seats: 4, cost: 480, note: 'Prepaid booth, gate 2. Big boot for luggage.' });
  mk('bot-riya', { type: 'stay', title: `Hostel room share · ${a2}`, area: a2, when: 'Tonight · 2 nights', seats: 2, cost: 1400, note: 'Safe hostel near college campus. Twin beds.' });
  mk('bot-nikhil', { type: 'explore', title: `Walk & Street Food · ${a3}`, area: a3, when: 'Tomorrow 5:30 PM', seats: 5, cost: 0, note: 'Exploring Park Street & Victoria Memorial.' });
}

function broadcastPlans() {
  io.emit('plans', [...plans.values()].sort((a, b) => b.createdAt - a.createdAt));
}

function pushDM(from, to, text, track = null) {
  const k = pairKey(from, to);
  const msg = { id: uid(), from, to, text, track, at: Date.now() };
  if (!convos.has(k)) convos.set(k, []);
  convos.get(k).push(msg);
  const payload = { ...msg, fromProfile: profileOf(from), toProfile: profileOf(to) };
  emitTo(from, 'dm', payload);
  emitTo(to, 'dm', payload);
  return msg;
}

function botSays(botId, toId, text, delay = 1200) {
  setTimeout(() => emitTo(toId, 'typing', { from: botId }), Math.max(300, delay - 900));
  setTimeout(() => pushDM(botId, toId, text), delay + Math.min(text.length * 18, 1400));
}

function connect(a, b) {
  connections.add(pairKey(a, b));
  pending.delete(`${a}>${b}`);
  pending.delete(`${b}>${a}`);
}

function pushRoom(code, from, text, track = null) {
  if (!rooms.has(code)) rooms.set(code, []);
  const msg = { id: uid(), from, fromProfile: profileOf(from), text, track, at: Date.now(), code };
  rooms.get(code).push(msg);
  io.to(`room:${code}`).emit('room:msg', msg);
}

/* ------------------------------------------------------------------ */
/* Sockets                                                             */
/* ------------------------------------------------------------------ */
io.on('connection', (socket) => {
  let me = null;

  socket.on('hello', ({ profile } = {}) => {
    if (!profile?.id) return;
    const existing = users.get(profile.id);
    me = existing || {
      id: profile.id, pos: null, journey: null, nowPlaying: null, playingSince: 0,
      ghost: false, radius: 20, showDemo: true,
    };
    Object.assign(me, {
      name: String(profile.name || 'Traveller').slice(0, 24),
      hue: Number(profile.hue) || 270,
      bio: String(profile.bio || '').slice(0, 140),
      work: String(profile.work || '').slice(0, 50),
      selfieVerified: !!profile.selfieVerified,
      photos: (profile.photos || []).slice(0, 3),
      tastes: (profile.tastes || []).slice(0, 8),
      socketId: socket.id,
      online: true,
    });
    clearTimeout(me.reapTimer);
    users.set(me.id, me);

    // Seed conversation with Riya from mockup if not existing
    const riyaKey = pairKey(me.id, 'bot-riya');
    if (!convos.has(riyaKey)) {
      connections.add(riyaKey);
      const now = Date.now();
      convos.set(riyaKey, [
        { id: 'm1', from: 'bot-riya', to: me.id, fromProfile: profileOf('bot-riya'), text: "Hey! You're listening to great music 🎧", at: now - 240000 },
        { id: 'm2', from: me.id, to: 'bot-riya', fromProfile: profileOf(me.id), text: "Yeahh! This song hits different on train journeys 🥺", at: now - 180000 },
        { id: 'm3', from: 'bot-riya', to: me.id, fromProfile: profileOf('bot-riya'), text: "Truee. Where are you heading?", at: now - 120000 },
        { id: 'm4', from: me.id, to: 'bot-riya', fromProfile: profileOf(me.id), text: "Kolkata, you?", at: now - 90000 },
        { id: 'm5', from: 'bot-riya', to: me.id, fromProfile: profileOf('bot-riya'), text: "Same! I'm going for college. We can catch up sometime there if you're up for it!!", at: now - 45000 },
        { id: 'm6', from: me.id, to: 'bot-riya', fromProfile: profileOf(me.id), text: "That's great! Sure, let's stay in touch 🥳", at: now - 15000 },
      ]);
    }

    const myConvos = {};
    const peers = {};
    for (const [k, msgs] of convos) {
      const [a, b] = k.split('|');
      if (a !== me.id && b !== me.id) continue;
      const peer = a === me.id ? b : a;
      myConvos[peer] = msgs;
      peers[peer] = profileOf(peer);
    }
    const myConnections = [];
    for (const k of connections) {
      const [a, b] = k.split('|');
      if (a === me.id || b === me.id) {
        const peer = a === me.id ? b : a;
        myConnections.push(peer);
        peers[peer] = profileOf(peer);
      }
    }
    socket.emit('init', {
      convos: myConvos, connections: myConnections, peers,
      plans: [...plans.values()].sort((a, b) => b.createdAt - a.createdAt),
    });
  });

  socket.on('presence', (p = {}) => {
    if (!me) return;
    if (p.pos && Number.isFinite(p.pos.lat) && Number.isFinite(p.pos.lng)) me.pos = p.pos;
    if ('ghost' in p) me.ghost = !!p.ghost;
    if ('showDemo' in p) me.showDemo = !!p.showDemo;
    if ('radius' in p) me.radius = Math.max(5, Math.min(2000, Number(p.radius) || 20));
    if ('nowPlaying' in p) { me.nowPlaying = p.nowPlaying; me.playingSince = p.playingSince || Date.now(); }
    if ('journey' in p) {
      const prevCode = normCode(me.journey?.code);
      const prevTo = me.journey?.to;
      me.journey = p.journey;
      const code = normCode(p.journey?.code);
      if (prevCode && prevCode !== code) socket.leave(`room:${prevCode}`);
      if (code && code !== prevCode) {
        socket.join(`room:${code}`);
        socket.emit('room:history', { code, messages: rooms.get(code) || [] });
        if (!rooms.get(code)?.length && me.showDemo) {
          setTimeout(() => pushRoom(code, 'bot-rohan', pick(ROOM_LINES)), 2500);
          setTimeout(() => pushRoom(code, 'bot-meher', pick(ROOM_LINES)), 7000);
        }
      }
      if (p.journey?.to && !eqCity(p.journey.to, prevTo || '')) {
        seedCityPlans(p.journey.to);
        broadcastPlans();
      }
    }
    socket.emit('nearby', computeNearby(me));
  });

  socket.on('wave', ({ to } = {}) => {
    if (!me || !to || to === me.id || isBlocked(me.id, to)) return;
    if (connections.has(pairKey(me.id, to))) return;
    const bot = botById(to);
    if (bot) {
      pending.add(`${me.id}>${to}`);
      setTimeout(() => {
        connect(me.id, to);
        emitTo(me.id, 'wave:accepted', { peer: profileOf(to) });
        botSays(to, me.id, pick(OPENERS), 1400);
      }, 1500 + Math.random() * 1200);
      return;
    }
    if (pending.has(`${to}>${me.id}`)) {
      connect(me.id, to);
      emitTo(me.id, 'wave:accepted', { peer: profileOf(to) });
      emitTo(to, 'wave:accepted', { peer: profileOf(me.id) });
      return;
    }
    pending.add(`${me.id}>${to}`);
    emitTo(to, 'wave:incoming', { from: profileOf(me.id), track: me.nowPlaying, journey: me.journey });
  });

  socket.on('wave:respond', ({ from, accept } = {}) => {
    if (!me || !pending.has(`${from}>${me.id}`)) return;
    if (accept) {
      connect(from, me.id);
      emitTo(from, 'wave:accepted', { peer: profileOf(me.id) });
      emitTo(me.id, 'wave:accepted', { peer: profileOf(from) });
    } else {
      pending.delete(`${from}>${me.id}`);
    }
  });

  // 1. Song Dedication Wave ("Mixtape Courting")
  socket.on('song:dedicate', ({ to, track, note } = {}) => {
    if (!me || !to || to === me.id || isBlocked(me.id, to)) return;
    const bot = botById(to);
    if (bot) {
      pending.add(`${me.id}>${to}`);
      setTimeout(() => {
        connect(me.id, to);
        emitTo(me.id, 'wave:accepted', { peer: profileOf(to) });
        emitTo(me.id, 'song:vibeBack', { peer: profileOf(to), track });
        const reply = bot.id === 'bot-riya'
          ? `Omg you dedicated "${track?.title || 'this song'}"?! This is literally my favorite track for night journeys 🥺🎧`
          : `Loved the song dedication "${track?.title || 'track'}"! Vibes are immaculate 👋`;
        botSays(to, me.id, reply, 1200);
      }, 1400);
      return;
    }
    pending.add(`${me.id}>${to}`);
    emitTo(to, 'song:incoming', {
      from: profileOf(me.id),
      track,
      note: note || 'Dedicated a travel track for you 🎧',
    });
  });

  // 2. Virtual Earphone Splitter ("Ek Earphone Mera, Ek Tera")
  socket.on('earphone:request', ({ to, track } = {}) => {
    if (!me || !to || to === me.id) return;
    const bot = botById(to);
    if (bot) {
      setTimeout(() => {
        emitTo(me.id, 'earphone:synced', {
          peer: profileOf(to),
          track: track || bot.fixedTrack || me.nowPlaying,
          syncedAt: Date.now(),
        });
      }, 1000);
      return;
    }
    emitTo(to, 'earphone:incoming', { from: profileOf(me.id), track });
  });

  socket.on('earphone:accept', ({ to, track } = {}) => {
    if (!me || !to) return;
    const syncedAt = Date.now();
    emitTo(to, 'earphone:synced', { peer: profileOf(me.id), track, syncedAt });
    emitTo(me.id, 'earphone:synced', { peer: profileOf(to), track, syncedAt });
  });

  // 3. Window Notes ("Passing Station Confessions")
  socket.on('windowNote:drop', (note = {}) => {
    if (!me || !note.text) return;
    const item = {
      id: `wn-${Date.now()}`,
      author: profileOf(me.id),
      station: note.station || 'Passing Station',
      text: String(note.text).slice(0, 160),
      track: note.track || me.nowPlaying || null,
      time: 'Just now · Live Transit',
      likes: 1,
    };
    windowNotes.unshift(item);
    io.emit('windowNote:new', item);
  });

  socket.on('windowNote:like', ({ id } = {}) => {
    const item = windowNotes.find((w) => w.id === id);
    if (item) {
      item.likes += 1;
      io.emit('windowNote:liked', { id, likes: item.likes });
    }
  });

  // 4. Compartment Lounge Jukebox
  socket.on('jukebox:vote', ({ code, id } = {}) => {
    const c = normCode(code || me?.journey?.code || '12301');
    const q = coachJukebox.get(c) || [];
    const item = q.find((x) => x.id === id);
    if (item) item.votes += 1;
    q.sort((a, b) => b.votes - a.votes);
    io.to(`room:${c}`).emit('jukebox:update', { code: c, queue: q });
  });

  socket.on('jukebox:add', ({ code, track } = {}) => {
    if (!track) return;
    const c = normCode(code || me?.journey?.code || '12301');
    if (!coachJukebox.has(c)) coachJukebox.set(c, []);
    const q = coachJukebox.get(c);
    const item = {
      id: `jb-${Date.now()}`,
      title: track.title,
      artist: track.artist,
      art: track.art,
      preview: track.preview,
      votes: 1,
      queuedBy: me?.name || 'Passenger',
    };
    q.push(item);
    q.sort((a, b) => b.votes - a.votes);
    io.to(`room:${c}`).emit('jukebox:update', { code: c, queue: q });
  });

  socket.on('dm', ({ to, text, track } = {}) => {
    if (!me || !to || isBlocked(me.id, to)) return;
    if (!connections.has(pairKey(me.id, to))) return; // consent first
    const clean = String(text || '').slice(0, 1000);
    if (!clean && !track) return;
    pushDM(me.id, to, clean, track || null);
    if (botById(to)) botSays(to, me.id, track ? 'Ooh adding this to my queue 🎧' : botReply(clean), 900);
  });

  socket.on('typing', ({ to } = {}) => {
    if (me && to) emitTo(to, 'typing', { from: me.id });
  });

  socket.on('room:msg', ({ text, track } = {}) => {
    const code = normCode(me?.journey?.code);
    if (!code) return;
    const clean = String(text || '').slice(0, 1000);
    if (!clean && !track) return;
    pushRoom(code, me.id, clean, track || null);
    if (me.showDemo && /cab|stay|chai|anyone|who/i.test(clean)) {
      setTimeout(() => pushRoom(code, 'bot-ananya', botReply(clean)), 2600);
    }
  });

  socket.on('plan:create', (p = {}) => {
    if (!me) return;
    const id = uid();
    const plan = {
      id, createdAt: Date.now(), isDemo: false,
      type: ['cab', 'stay', 'food', 'explore'].includes(p.type) ? p.type : 'cab',
      title: String(p.title || 'Untitled plan').slice(0, 60),
      city: String(p.city || me.journey?.to || '').slice(0, 40),
      area: String(p.area || '').slice(0, 40),
      when: String(p.when || 'On arrival').slice(0, 40),
      seats: Math.max(2, Math.min(12, Number(p.seats) || 4)),
      cost: Math.max(0, Math.min(100000, Number(p.cost) || 0)),
      note: String(p.note || '').slice(0, 200),
      author: profileOf(me.id),
      members: [profileOf(me.id)],
    };
    plans.set(id, plan);
    broadcastPlans();
    if (me.showDemo) {
      const joiner = BOTS.find((b) => b.needs.includes(plan.type)) || BOTS[0];
      setTimeout(() => {
        const live = plans.get(id);
        if (!live || live.members.length >= live.seats) return;
        live.members.push(profileOf(joiner.id));
        connect(me.id, joiner.id);
        emitTo(me.id, 'plan:joined', { plan: live, who: profileOf(joiner.id) });
        broadcastPlans();
        botSays(joiner.id, me.id, `Joined your plan "${live.title}" 🙌 count me in!`, 1500);
      }, 4500);
    }
  });

  socket.on('plan:join', ({ id } = {}) => {
    const plan = plans.get(id);
    if (!me || !plan || plan.members.some((m) => m.id === me.id) || plan.members.length >= plan.seats) return;
    plan.members.push(profileOf(me.id));
    connect(me.id, plan.author.id);
    broadcastPlans();
    emitTo(plan.author.id, 'plan:joined', { plan, who: profileOf(me.id) });
    if (plan.author.isBot) botSays(plan.author.id, me.id, `Welcome aboard "${plan.title}"! I'll share the meet point here.`, 1200);
  });

  socket.on('plan:leave', ({ id } = {}) => {
    const plan = plans.get(id);
    if (!me || !plan) return;
    if (plan.author.id === me.id) plans.delete(id);
    else plan.members = plan.members.filter((m) => m.id !== me.id);
    broadcastPlans();
  });

  socket.on('tunein', ({ to } = {}) => {
    if (!me || !to) return;
    emitTo(to, 'tunein:notify', { from: profileOf(me.id), track: me.nowPlaying });
  });

  socket.on('block', ({ id } = {}) => {
    if (!me || !id) return;
    if (!blocks.has(me.id)) blocks.set(me.id, new Set());
    blocks.get(me.id).add(id);
    connections.delete(pairKey(me.id, id));
  });

  socket.on('arrived', () => {
    if (!me) return;
    const code = normCode(me.journey?.code);
    if (code) socket.leave(`room:${code}`);
    me.journey = null;
  });

  socket.on('disconnect', () => {
    if (!me || me.socketId !== socket.id) return;
    me.online = false;
    me.socketId = null;
    const ref = me;
    ref.reapTimer = setTimeout(() => { if (!ref.online) users.delete(ref.id); }, 5 * 60 * 1000);
  });
});

setInterval(() => {
  rotateBots();
  for (const u of users.values()) {
    if (u.online && u.socketId && u.pos) io.to(u.socketId).emit('nearby', computeNearby(u));
  }
}, 2000);

http.listen(PORT, () => console.log(`[tune-buddy] api + realtime on http://localhost:${PORT}`));
loadCatalog().then(() => rotateBots(true)).catch((e) => console.warn('[catalog] failed', e.message));
