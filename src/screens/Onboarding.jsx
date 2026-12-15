import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowRight, Briefcase } from 'lucide-react';
import { useApp } from '../state/AppState';
import { Button, Chip, Segmented } from '../components/ui';
import { MODES, PURPOSES, NEEDS, TASTES } from '../lib/util';

const SAMPLE_PHOTO_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&auto=format&fit=crop&q=80',
];

export default function Onboarding() {
  const { onboard } = useApp();
  const [step, setStep] = useState(1);

  // Profile data
  const [name, setName] = useState('');
  const [work, setWork] = useState('Product Designer');
  const [tastes, setTastes] = useState(['Indie', 'Alternative']);

  // Journey data
  const [mode, setMode] = useState('train');
  const [code, setCode] = useState('12301 Coach B2');
  const [from, setFrom] = useState('Howrah');
  const [to, setTo] = useState('Kolkata');
  const [purpose, setPurpose] = useState('Going home');
  const [needs, setNeeds] = useState(['cab', 'stay']);

  const toggleTaste = (t) => {
    setTastes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const toggleNeed = (n) => {
    setNeeds((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));
  };

  const handleFinish = () => {
    const finalName = name.trim() || 'Night Passenger';
    const me = {
      name: finalName,
      work: work.trim() || 'Commuter',
      hue: 270,
      bio: 'Headphones always on. Say hi or wave.',
      selfieVerified: true,
      photos: SAMPLE_PHOTO_PRESETS,
      tastes,
    };
    const journey = {
      mode,
      code: code.trim(),
      from: from.trim() || 'Origin',
      to: to.trim() || 'Kolkata',
      purpose,
      needs,
    };
    onboard(me, journey);
  };

  return (
    <div className="onboarding-overlay">
      <motion.div
        className="onboarding-card card"
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 340, damping: 28 }}
      >
        <header className="onboarding-header">
          <div className="row" style={{ gap: 8 }}>
            <span className="live-beacon" />
            <span className="t-label purple">Tune Buddy Proximity</span>
          </div>
          <h1 className="t-large" style={{ marginTop: 8 }}>
            {step === 1 ? 'Join the Verified Circle' : 'Where are you travelling?'}
          </h1>
          <p className="t-sub" style={{ marginTop: 6 }}>
            {step === 1
              ? 'Connect with authentic passengers within 50-100m. Every traveler is selfie-verified with 3 real photos.'
              : 'Auto-detects your transit and connects you with co-passengers sharing cabs, stays, or playlists.'}
          </p>
        </header>

        {step === 1 ? (
          <div className="col" style={{ gap: 16, marginTop: 20 }}>
            {/* 3 Photos Preview Grid */}
            <div className="verify-photos-row">
              {SAMPLE_PHOTO_PRESETS.map((url, idx) => (
                <div key={idx} className="photo-slot card">
                  <img src={url} alt={`Photo ${idx + 1}`} />
                </div>
              ))}
            </div>

            <div className="row" style={{ gap: 8, alignItems: 'center', background: 'var(--ink-2)', padding: '10px 14px', borderRadius: 12 }}>
              <ShieldCheck size={18} className="purple" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <span className="t-head" style={{ fontSize: 13.5 }}>3-Photo Selfie Verification</span>
                <div className="t-sub" style={{ fontSize: 11.5 }}>Active · Identity confirmed</div>
              </div>
              <span className="tag verified">Verified ✓</span>
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="t-label" htmlFor="ob-name">Your Name</label>
                <input
                  id="ob-name"
                  className="input"
                  placeholder="e.g. Priyam / Riya"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  maxLength={24}
                />
              </div>

              <div className="field">
                <label className="t-label" htmlFor="ob-work">Profession</label>
                <input
                  id="ob-work"
                  className="input"
                  placeholder="e.g. Architect at Studio 9"
                  value={work}
                  onChange={(e) => setWork(e.target.value)}
                  maxLength={36}
                />
              </div>
            </div>

            <div className="field">
              <label className="t-label">Music Taste Tags</label>
              <div className="chip-row">
                {TASTES.map((t) => (
                  <Chip key={t} on={tastes.includes(t)} onClick={() => toggleTaste(t)}>
                    {t}
                  </Chip>
                ))}
              </div>
            </div>

            <Button
              id="ob-next-btn"
              size="lg"
              block
              iconRight={ArrowRight}
              onClick={() => setStep(2)}
              disabled={!name.trim()}
            >
              Continue to Transit Route
            </Button>
          </div>
        ) : (
          <div className="col" style={{ gap: 16, marginTop: 20 }}>
            <div className="field">
              <label className="t-label">Mode of Travel</label>
              <Segmented
                id="ob-mode"
                block
                options={MODES.map((m) => ({ value: m.value, label: m.label, icon: m.icon }))}
                value={mode}
                onChange={setMode}
              />
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="t-label" htmlFor="ob-code">Coach / Route Code</label>
                <input
                  id="ob-code"
                  className="input mono"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. 12301 Coach B2"
                />
              </div>
              <div className="field">
                <label className="t-label" htmlFor="ob-purpose">Purpose</label>
                <select
                  id="ob-purpose"
                  className="input"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                >
                  {PURPOSES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="t-label" htmlFor="ob-from">Departed From</label>
                <input
                  id="ob-from"
                  className="input"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="Howrah"
                />
              </div>
              <div className="field">
                <label className="t-label" htmlFor="ob-to">Heading To</label>
                <input
                  id="ob-to"
                  className="input"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="Kolkata"
                />
              </div>
            </div>

            <div className="field">
              <label className="t-label">Looking for on arrival</label>
              <div className="chip-row">
                {NEEDS.map((n) => (
                  <Chip key={n.value} on={needs.includes(n.value)} icon={n.icon} onClick={() => toggleNeed(n.value)}>
                    {n.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="row" style={{ gap: 10 }}>
              <Button size="lg" variant="secondary" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button id="ob-start-btn" size="lg" block onClick={handleFinish}>
                Enter Dark Map
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
