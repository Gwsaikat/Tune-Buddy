import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, animate, useMotionValue, useTransform, useDragControls } from 'framer-motion';
import { Music2 } from 'lucide-react';
import { avatarBg, initials } from '../lib/util';

export const spring = { type: 'spring', stiffness: 520, damping: 34, mass: 0.8 };
export const softSpring = { type: 'spring', stiffness: 300, damping: 30 };

/* Capsule button — compresses on press like iOS */
export function Button({ variant = 'primary', size, block, icon: Icon, iconRight: IconR, children, className = '', ...rest }) {
  const sz = size === 'sm' ? 15 : size === 'lg' ? 19 : 17;
  return (
    <motion.button
      whileTap={{ scale: 0.955 }}
      transition={spring}
      className={`btn btn-${variant} ${size ? `btn-${size}` : ''} ${block ? 'btn-block' : ''} ${className}`}
      {...rest}
    >
      {Icon && <Icon size={sz} strokeWidth={2.3} />}
      {children}
      {IconR && <IconR size={sz} strokeWidth={2.3} />}
    </motion.button>
  );
}

export function IconButton({ icon: Icon, size, variant, label, className = '', iconSize, ...rest }) {
  const s = iconSize || (size === 'sm' ? 15 : size === 'lg' ? 22 : size === 'xl' ? 28 : 18);
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      transition={spring}
      aria-label={label}
      title={label}
      className={`icon-btn ${size || ''} ${variant ? `is-${variant}` : ''} ${className}`}
      {...rest}
    >
      <Icon size={s} strokeWidth={2.2} />
    </motion.button>
  );
}

/* Segmented control with a sliding thumb */
export function Segmented({ options, value, onChange, block, size, id: idProp }) {
  const auto = useId();
  const id = idProp || auto;
  return (
    <div className={`seg ${block ? 'block' : ''}`} role="tablist">
      {options.map((o) => {
        const active = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            id={`${id}-${o.value}`}
            role="tab"
            aria-selected={active}
            className={`seg-item ${active ? 'is-active' : ''}`}
            style={size === 'sm' ? { height: 28, fontSize: 12.5, padding: '0 10px' } : undefined}
            onClick={() => onChange(o.value)}
          >
            {active && <motion.span layoutId={`thumb-${id}`} className="seg-thumb" transition={spring} />}
            {Icon && <Icon size={15} strokeWidth={2.3} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* iOS switch — knob stretches while pressed */
export function Switch({ checked, onChange, id, label }) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      id={id}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? 'is-on' : ''}`}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onClick={() => onChange(!checked)}
    >
      <motion.span layout className="switch-knob" animate={{ width: pressed ? 33 : 27 }} transition={spring} />
    </button>
  );
}

export function Chip({ on, onClick, icon: Icon, children, id }) {
  return (
    <motion.button id={id} whileTap={{ scale: 0.93 }} transition={spring} className={`chip ${on ? 'is-on' : ''}`} onClick={onClick}>
      {Icon && <Icon size={15} strokeWidth={2.2} />}
      {children}
    </motion.button>
  );
}

export function Avatar({ name, hue = 30, size = 40, online, className = '' }) {
  return (
    <span className={`avatar ${className}`} style={{ '--size': `${size}px`, background: avatarBg(hue) }}>
      {initials(name)}
      {online && <span className="presence" />}
    </span>
  );
}

export function Art({ track, size = 48, radius, className = '' }) {
  const [err, setErr] = useState(false);
  const src = size > 160 ? track?.art : track?.artSm || track?.art;
  return (
    <span className={`art ${className}`} style={{ width: size, height: size, borderRadius: radius }}>
      {src && !err ? (
        <img src={src} alt={track ? `${track.title} cover` : ''} loading="lazy" onError={() => setErr(true)} />
      ) : (
        <span className="art-fallback"><Music2 size={size * 0.38} /></span>
      )}
    </span>
  );
}

export function Equalizer({ playing = true, className = '' }) {
  return (
    <span className={`eq ${playing ? '' : 'paused'} ${className}`} aria-hidden>
      <i /><i /><i /><i />
    </span>
  );
}

/* Split-flap departure board text */
const FLAP_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789→·';
export function SplitFlap({ text = '', className = '', speed = 38 }) {
  const target = text.toUpperCase();
  const [chars, setChars] = useState(() => target.split(''));
  useEffect(() => {
    let step = 0;
    const settleAt = target.split('').map((_, i) => 3 + i * 1.2);
    const max = Math.max(...settleAt, 0);
    const t = setInterval(() => {
      step += 1;
      setChars(
        target.split('').map((c, i) =>
          c === ' ' || step >= settleAt[i] ? c : FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)],
        ),
      );
      if (step > max) clearInterval(t);
    }, speed);
    return () => clearInterval(t);
  }, [target, speed]);
  return (
    <span className={`flap ${className}`} aria-label={text}>
      {chars.map((c, i) => (
        <span key={i} className={`flap-cell ${c === ' ' ? 'is-space' : ''}`} aria-hidden>
          <span key={c} className="flap-char">{c}</span>
        </span>
      ))}
    </span>
  );
}

/* Bottom sheet — drag down to dismiss */
export function Sheet({ open, onClose, children, title, id, actions }) {
  const controls = useDragControls();
  const startDrag = (e) => controls.start(e);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
          />
          <motion.section
            id={id}
            role="dialog"
            aria-modal="true"
            className="sheet"
            style={{ x: '-50%' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.7 }}
            dragListener={false}
            dragControls={controls}
            onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 600) onClose(); }}
          >
            <div className="sheet-grab" onPointerDown={startDrag}><i /></div>
            {(title || actions) && (
              <div className="sheet-head" onPointerDown={startDrag}>
                {title && <h2 className="t-title">{title}</h2>}
                {actions}
              </div>
            )}
            <div className="sheet-body">{children}</div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}

/* Apple-Music-style scrubber — thickens while hovered/dragged */
export function Scrubber({ value, max, onSeek, id }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(null);
  const frac = drag ?? (max ? value / max : 0);
  const fracAt = (e) => {
    const r = ref.current.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  };
  return (
    <div
      id={id}
      ref={ref}
      className={`scrub ${drag != null ? 'is-drag' : ''}`}
      role="slider"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(frac * 100)}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag(fracAt(e)); }}
      onPointerMove={(e) => { if (drag != null) setDrag(fracAt(e)); }}
      onPointerUp={(e) => { if (drag != null) { onSeek(fracAt(e)); setDrag(null); } }}
    >
      <div className="scrub-track">
        <div className="scrub-fill" style={{ width: `${frac * 100}%` }} />
      </div>
    </div>
  );
}

export function Stepper({ value, min = 1, max = 12, onChange, id }) {
  return (
    <div className="stepper" id={id}>
      <motion.button whileTap={{ scale: 0.8 }} transition={spring} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label="Decrease">−</motion.button>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} className="val" initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} transition={spring}>
          {value}
        </motion.span>
      </AnimatePresence>
      <motion.button whileTap={{ scale: 0.8 }} transition={spring} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Increase">+</motion.button>
    </div>
  );
}

/* Number that rolls to its new value */
export function RollingNumber({ value, format = (n) => Math.round(n) }) {
  const mv = useMotionValue(value);
  const out = useTransform(mv, (v) => format(v));
  const [text, setText] = useState(format(value));
  useEffect(() => out.on('change', setText), [out]);
  useEffect(() => {
    const c = animate(mv, value, { type: 'spring', stiffness: 140, damping: 22 });
    return c.stop;
  }, [value, mv]);
  return <span className="mono">{text}</span>;
}

export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="empty">
      {Icon && <Icon size={44} strokeWidth={1.5} />}
      <div className="t-head" style={{ color: 'var(--paper-2)' }}>{title}</div>
      {children && <div className="t-sub" style={{ maxWidth: 300 }}>{children}</div>}
    </div>
  );
}
