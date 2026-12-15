// Simulated travellers with verified profiles, 3 genuine photos, work occupation, and relative coordinates.

export const BOTS = [
  {
    id: 'bot-riya',
    name: 'Riya',
    hue: 160,
    age: 21,
    work: 'Design & Media Student',
    selfieVerified: true,
    bio: 'Traveler, indie music head. Window seats & warm coffee.',
    photos: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&auto=format&fit=crop&q=80',
    ],
    tastes: ['Indie', 'Arijit Singh', 'Chill', 'Travel', 'Books'],
    offset: { dx: 1.5, dy: 1.5 }, // exactly ~2m away!
    sameVehicle: true,
    dest: 'same',
    purpose: 'Going for college',
    needs: ['stay', 'cab'],
    trackTitle: 'I Wanna Be Yours',
    trackArtist: 'Arctic Monkeys',
  },
  {
    id: 'bot-aman',
    name: 'Aman',
    hue: 200,
    age: 26,
    work: 'Software Developer',
    selfieVerified: true,
    bio: 'Daily commuter. Headphones permanently glued on.',
    photos: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=600&auto=format&fit=crop&q=80',
    ],
    tastes: ['Synthwave', 'Pop', 'The Weeknd'],
    offset: { dx: 7, dy: -5 }, // ~9m
    sameVehicle: true,
    dest: 'same',
    purpose: 'For office work',
    needs: ['cab'],
    trackTitle: 'Blinding Lights',
    trackArtist: 'The Weeknd',
  },
  {
    id: 'bot-nikhil',
    name: 'Nikhil',
    hue: 280,
    age: 24,
    work: 'Architect & 3D Artist',
    selfieVerified: true,
    bio: 'Arriving in Kolkata for an interview. Need stay tips!',
    photos: [
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&auto=format&fit=crop&q=80',
    ],
    tastes: ['Acoustic', 'Kodaline', 'Chill'],
    offset: { dx: -10, dy: 9 }, // ~13m
    sameVehicle: true,
    dest: 'same',
    purpose: 'Looking for stay',
    needs: ['stay'],
    trackTitle: 'All I Want',
    trackArtist: 'Kodaline',
  },
  {
    id: 'bot-sneha',
    name: 'Sneha',
    hue: 330,
    age: 23,
    work: 'Travel Blogger & Photographer',
    selfieVerified: true,
    bio: 'Exploring every ghat and bookstore in town.',
    photos: [
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    ],
    tastes: ['Bollywood', 'Arijit Singh', 'Melody'],
    offset: { dx: 13, dy: 10 }, // ~16m
    sameVehicle: true,
    dest: 'same',
    purpose: 'Exploring the city',
    needs: ['explore', 'food'],
    trackTitle: 'Kesariya',
    trackArtist: 'Arijit Singh',
  },
  {
    id: 'bot-meher',
    name: 'Meher Roy',
    hue: 24,
    age: 22,
    work: 'Student at St. Xaviers',
    selfieVerified: true,
    bio: 'Window seat view, lo-fi beats, college fest prep.',
    photos: [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80',
    ],
    tastes: ['Bollywood', 'King', 'Hip-Hop'],
    offset: { dx: -7, dy: -14 }, // ~16m
    sameVehicle: true,
    dest: 'same',
    purpose: 'Going for college',
    needs: ['food'],
    trackTitle: 'Maan Meri Jaan',
    trackArtist: 'King',
  },
  {
    id: 'bot-kabir',
    name: 'Kabir Varma',
    hue: 45,
    age: 27,
    work: 'Filmmaker',
    selfieVerified: true,
    bio: 'Chasing the golden hour. Vintage acoustics.',
    photos: [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&auto=format&fit=crop&q=80',
    ],
    tastes: ['Indie', 'Stephen Sanchez', 'Retro'],
    offset: { dx: -15, dy: -8 }, // ~17m
    sameVehicle: true,
    dest: 'same',
    purpose: 'Trip',
    needs: ['stay', 'explore'],
    trackTitle: 'Until I Found You',
    trackArtist: 'Stephen Sanchez',
  },
];

const REPLIES = [
  { re: /\b(hi|hey|hello|hola|yo)\b/i, out: ['Hey! Saw you nearby on the map 👋', 'Hii! Nice taste in music btw', 'Hey hey, which stop are you getting off at?'] },
  { re: /stay|hostel|hotel|room|pg/i, out: ['I am also looking for a stay! Found a decent verified hostel near Park Street, ₹700/night split 2 ways?', 'Yes!! Let’s split, I was about to post on the co-travel board.'] },
  { re: /cab|uber|ola|taxi|auto|ride/i, out: ['Cab split sounds perfect. From station se ~₹450, so ₹225 each.', 'I’m in for the cab. Let’s meet at the prepaid taxi gate?'] },
  { re: /song|track|music|listen|playlist|tune/i, out: ['Tune in to what I’m playing 🎧 you’ll love it', 'Send me your top 3 tracks, I’ll add them to my travel queue', 'Honestly this track is the whole vibe of this journey'] },
  { re: /where|going|destination|stop/i, out: ['Same route as you! Getting off at the terminus.', 'Terminus station. Then splitting a cab downtown.'] },
  { re: /food|eat|hungry|chai|snack/i, out: ['Next stop has great kulhad chai, I’ll grab two?', 'I have snacks from the pantry, happy to share.'] },
];
const FALLBACK = ['Haha true', 'Sounds good to me!', 'Let’s do it 🙌', 'Wait that’s so relatable', 'Ok adding this to our plan'];

export function botReply(text) {
  for (const r of REPLIES) {
    if (r.re.test(text)) return pick(r.out);
  }
  return pick(FALLBACK);
}

export const OPENERS = [
  'Hey! Waved back 👋 loving your vibe',
  'Hi! Saw you on the dark map, heading the same way?',
  'Yo! Finally someone with great music taste nearby',
];

export const ROOM_LINES = [
  'Anyone heading towards Park Street / City Centre? Cab split ready.',
  'Charging port near seat 24 works if anyone needs juice ⚡',
  'Who’s playing Local Train? Huge respect.',
  'Chai stop in 10 mins at the next junction ☕',
];

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const CITY_AREAS = {
  kolkata: ['Park Street', 'Salt Lake Sec V', 'Esplanade', 'Gariahat'],
  delhi: ['Connaught Place', 'Hauz Khas', 'Paharganj', 'Cyber City'],
  mumbai: ['Bandra West', 'Colaba', 'Andheri East', 'Powai'],
  bengaluru: ['Koramangala', 'Indiranagar', 'HSR Layout', 'MG Road'],
};

export function areasFor(city = '') {
  return CITY_AREAS[city.trim().toLowerCase()] || ['City centre', 'Near station', 'Old town'];
}
