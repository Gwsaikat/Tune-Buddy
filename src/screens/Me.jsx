import { useState } from 'react';
import {
  ArrowLeft, Edit3, ShieldCheck, Train, Bus, MapPin, Plus,
  MoreHorizontal, Music, Users, Compass, Check
} from 'lucide-react';
import { useApp } from '../state/AppState';
import { Button, Sheet } from '../components/ui';

export default function Me() {
  const { state, go, setSettings, setJourney, toast } = useApp();
  const [editing, setEditing] = useState(false);

  const me = state.me || {
    name: 'Saikat',
    handle: '@saikat',
    photos: ['https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80'],
    tastes: ['Indie', 'Lo-Fi', 'Travel', 'Tech', 'Books'],
    stats: { songs: 127, peopleMet: 48, trips: 12 },
  };

  const journey = state.journey || {
    from: 'Howrah',
    to: 'Kolkata',
    date: 'Today',
    mode: 'train',
    purpose: 'For meeting',
  };

  const tastes = me.tastes || ['Indie', 'Lo-Fi', 'Travel', 'Tech', 'Books'];

  return (
    <div className="screen profile-screen">
      {/* Top Header matching Screen 11 in mockup */}
      <header className="profile-top-nav">
        <button className="profile-nav-btn" onClick={() => go('home')} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h1 className="profile-top-title">Profile</h1>
        <button className="profile-edit-text-btn" onClick={() => setEditing(true)}>
          Edit
        </button>
      </header>

      {/* Main Profile Info Header */}
      <section className="profile-hero-block">
        <div className="profile-avatar-wrapper">
          <img
            src={me.photos?.[0] || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80'}
            alt={me.name}
            className="profile-hero-avatar"
          />
          <span className="profile-verified-badge">
            <ShieldCheck size={14} strokeWidth={2.4} />
          </span>
        </div>

        <h2 className="profile-display-name">{me.name}</h2>
        <div className="profile-handle muted">{me.handle || '@saikat'}</div>

        {/* 3 Stats (Screen 11 in mockup) */}
        <div className="profile-stats-grid">
          <div className="profile-stat-item">
            <span className="psi-val mono">{me.stats?.songs || 127}</span>
            <span className="psi-label">Songs</span>
          </div>
          <div className="profile-stat-divider" />
          <div className="profile-stat-item">
            <span className="psi-val mono">{me.stats?.peopleMet || 48}</span>
            <span className="psi-label">People Met</span>
          </div>
          <div className="profile-stat-divider" />
          <div className="profile-stat-item">
            <span className="psi-val mono">{me.stats?.trips || 12}</span>
            <span className="psi-label">Trips</span>
          </div>
        </div>

        {/* Interest Tags */}
        <div className="profile-interests-row">
          {tastes.map((tag) => (
            <span key={tag} className="profile-tag-pill">{tag}</span>
          ))}
        </div>
      </section>

      {/* "My Travel Plans" Section (Screen 11 in mockup) */}
      <section className="profile-plans-section">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 className="t-head" style={{ fontSize: 16 }}>My Travel Plans</h3>
          <button className="profile-add-plan-btn" onClick={() => go('board')}>
            <Plus size={14} /> Add
          </button>
        </div>

        {journey && (
          <div className="profile-plan-card card">
            <div className="ppc-icon-wrap">
              <Train size={18} className="purple" />
            </div>

            <div className="ppc-details">
              <div className="ppc-route mono">
                {journey.from} → {journey.to}
              </div>
              <div className="ppc-meta t-sub">
                {journey.date || 'Today'} · Train {journey.purpose ? `· ${journey.purpose}` : ''}
              </div>
            </div>

            <button
              className="ppc-more-btn"
              onClick={() => toast({ title: 'Plan options', text: 'Active travel journey.' })}
            >
              <MoreHorizontal size={18} />
            </button>
          </div>
        )}
      </section>

      {/* Selfie Verification Details Card */}
      <section className="profile-verification-card card" style={{ marginTop: 20 }}>
        <div className="row" style={{ gap: 10, alignItems: 'center' }}>
          <ShieldCheck size={22} className="purple" />
          <div>
            <div style={{ fontWeight: 650, fontSize: 14 }}>Selfie & Identity Verified</div>
            <div className="t-sub" style={{ fontSize: 12 }}>Your profile displays the verified badge to transit passengers.</div>
          </div>
        </div>
      </section>
    </div>
  );
}
