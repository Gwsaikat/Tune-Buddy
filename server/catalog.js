// Music catalog backed by the public iTunes Search API (30s previews, no key).
// Results are normalised into a compact Track shape used across the app.

const SEED_QUERIES = [
  'Arctic Monkeys I Wanna Be Yours',
  'King Maan Meri Jaan',
  'Arijit Singh Kesariya',
  'Stephen Sanchez Until I Found You',
  'The Weeknd Blinding Lights',
  'Kodaline All I Want',
  'Local Train Aaoge Tum Kabhi',
  'Prateek Kuhad cold mess',
  'Anuv Jain Baarishein',
  'Lucky Ali O Sanam',
  'Ritviz Udd Gaye',
  'AR Rahman Kun Faya Kun',
  'Coldplay Yellow',
  'Taylor Swift August',
  'The Local Train Choo Lo',
  'Mohit Chauhan Tum Se Hi',
  'Cigarettes After Sex Apocalypse',
];

export function normalise(r) {
  if (!r || !r.trackId || !r.previewUrl) return null;
  return {
    id: String(r.trackId),
    title: r.trackName,
    artist: r.artistName,
    album: r.collectionName || '',
    art: (r.artworkUrl100 || '').replace('100x100bb', '600x600bb'),
    artSm: (r.artworkUrl100 || '').replace('100x100bb', '160x160bb'),
    preview: r.previewUrl,
    duration: r.trackTimeMillis || 30000,
    genre: r.primaryGenreName || 'Music',
  };
}

export async function itunesSearch(term, limit = 25) {
  const url = `https://itunes.apple.com/search?${new URLSearchParams({
    term,
    media: 'music',
    entity: 'song',
    limit: String(limit),
    country: 'IN',
  })}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'TuneBuddy/0.1' } });
  if (!res.ok) throw new Error(`iTunes ${res.status}`);
  const data = await res.json();
  return (data.results || []).map(normalise).filter(Boolean);
}

// Seed catalog — the pool simulated travellers pick their "now playing" from.
export const catalog = [];

export async function loadCatalog() {
  const results = await Promise.allSettled(SEED_QUERIES.map((q) => itunesSearch(q, 3)));
  const seen = new Set();
  for (const r of results) {
    if (r.status !== 'fulfilled') continue;
    const first = r.value[0];
    if (first && !seen.has(first.id)) {
      seen.add(first.id);
      catalog.push(first);
    }
  }
  console.log(`[catalog] loaded ${catalog.length} tracks`);
  return catalog;
}
