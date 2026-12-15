import { motion, AnimatePresence } from 'framer-motion';
import { Art, Avatar } from './ui';

const fmtR = (m) => (m >= 1000 ? `${(m / 1000).toFixed(m % 1000 ? 1 : 0)}km` : `${Math.round(m)}m`);

/**
 * Proximity radar. People are placed by real bearing + distance (approximate),
 * so the layout matches where they are around you. Album art = what they hear.
 */
export function Radar({ people, radius, me, myTrack, onPick, selectedId }) {
  return (
    <div className="radar" role="img" aria-label={`${people.length} people within ${fmtR(radius)}`}>
      <div className="radar-inner">
        {[0.33, 0.66, 1].map((r) => (
          <div key={r} className="ring" style={{ width: `${r * 100}%`, height: `${r * 100}%` }}>
            <span className="ring-label mono">{fmtR(radius * r)}</span>
          </div>
        ))}
        <div className="cross h" />
        <div className="cross v" />
        <span className="compass mono">N</span>
        <div className="sweep" />

        <div className="radar-me">
          {myTrack ? <Art track={myTrack} size={56} radius="50%" /> : <Avatar name={me?.name} hue={me?.hue} size={52} />}
          <span className="radar-me-label">You</span>
        </div>

        <AnimatePresence>
          {people.map((p) => {
            const f = Math.min(p.distance / radius, 1);
            const rr = 0.16 + f * 0.78;
            const a = (p.bearing * Math.PI) / 180;
            const left = `${50 + Math.sin(a) * rr * 50}%`;
            const top = `${50 - Math.cos(a) * rr * 50}%`;
            const same = p.nowPlaying && myTrack && p.nowPlaying.id === myTrack.id;
            return (
              <motion.button
                key={p.id}
                id={`blip-${p.id}`}
                className={`blip ${p.match.score >= 50 ? 'is-hot' : ''} ${same ? 'is-same' : ''} ${selectedId === p.id ? 'is-sel' : ''}`}
                style={{ x: '-50%', y: '-50%' }}
                initial={{ scale: 0, opacity: 0, left, top }}
                animate={{ scale: 1, opacity: 1, left, top }}
                exit={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                onClick={() => onPick(p.id)}
                aria-label={`${p.name}, ${p.nowPlaying ? `listening to ${p.nowPlaying.title}` : 'not playing'}`}
              >
                {p.nowPlaying && <span className="blip-pulse" />}
                {p.nowPlaying ? <Art track={p.nowPlaying} size={44} radius="50%" /> : <Avatar name={p.name} hue={p.hue} size={40} />}
                {p.sameVehicle && <span className="blip-badge" aria-hidden />}
                <span className="blip-name">{p.name}</span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
