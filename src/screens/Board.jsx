import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, ArrowUpDown, Calendar, MapPin, Search, Plus,
  MessageCircle, Headphones, Car, BedDouble, Compass, UtensilsCrossed,
  Image, X, Check, Clock
} from 'lucide-react';
import { useApp } from '../state/AppState';
import { usePlayer } from '../state/Player';
import { Avatar, Button, Sheet, RollingNumber, Stepper } from '../components/ui';
import { rupees } from '../lib/util';

const POST_TAGS = ['Travel', 'Looking for stay', 'Find travel buddy', 'Cab split', 'Explore city'];

export default function Board() {
  const { state, go, openPerson, openChat, createPlan, joinPlan, leavePlan, toast } = useApp();
  const player = usePlayer();

  const [fromCity, setFromCity] = useState(state.journey?.from || 'Howrah');
  const [toCity, setToCity] = useState(state.journey?.to || 'Kolkata');
  const [travelDate, setTravelDate] = useState('Today');
  const [creating, setCreating] = useState(false);

  // Post creation form state (Screen 10 in mockup)
  const [postText, setPostText] = useState('Heading to Kolkata tomorrow for college. Anyone else going?');
  const [selectedTags, setSelectedTags] = useState(['Travel', 'Looking for stay']);

  const swapCities = () => {
    setFromCity(toCity);
    setToCity(fromCity);
  };

  const toggleTag = (t) => {
    if (selectedTags.includes(t)) {
      setSelectedTags(selectedTags.filter((x) => x !== t));
    } else {
      setSelectedTags([...selectedTags, t]);
    }
  };

  const handlePostSubmit = () => {
    createPlan({
      title: postText.slice(0, 50),
      note: postText,
      city: toCity,
      type: selectedTags.includes('Looking for stay') ? 'stay' : 'cab',
      when: travelDate,
      seats: 4,
      cost: 450,
    });
    setCreating(false);
    toast({ kind: 'go', title: 'Post published!', text: 'Travelers on this route can now connect with you.' });
  };

  // Travelers on this route (from nearby or bots)
  const routeTravelers = useMemo(() => {
    return state.nearby.filter((p) => {
      const dest = p.journey?.to || 'Kolkata';
      return dest.toLowerCase().includes(toCity.toLowerCase()) || toCity.toLowerCase().includes(dest.toLowerCase());
    });
  }, [state.nearby, toCity]);

  return (
    <div className="screen route-screen">
      {/* Top Header matching Screen 5 in mockup */}
      <header className="route-top-nav">
        <button className="route-nav-btn" onClick={() => go('home')} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <div className="route-header-text">
          <h1 className="route-title">Find People on Your Route</h1>
          <p className="route-sub">Connect with travelers going to the same place.</p>
        </div>
      </header>

      {/* Route Inputs Card (Screen 5 in mockup) */}
      <section className="route-planner-card card">
        {/* From Field */}
        <div className="route-field-row">
          <div className="rfr-icon-wrap">
            <MapPin size={16} className="purple" />
          </div>
          <div className="rfr-input-block">
            <span className="t-label muted">From</span>
            <input
              type="text"
              className="route-input"
              value={fromCity}
              onChange={(e) => setFromCity(e.target.value)}
            />
          </div>
          <button className="route-swap-btn" onClick={swapCities} title="Swap Locations">
            <ArrowUpDown size={16} />
          </button>
        </div>

        <div className="route-divider" />

        {/* To Field */}
        <div className="route-field-row">
          <div className="rfr-icon-wrap">
            <MapPin size={16} className="purple" />
          </div>
          <div className="rfr-input-block">
            <span className="t-label muted">To</span>
            <input
              type="text"
              className="route-input"
              value={toCity}
              onChange={(e) => setToCity(e.target.value)}
            />
          </div>
        </div>

        <div className="route-divider" />

        {/* Date Field */}
        <div className="route-field-row">
          <div className="rfr-icon-wrap">
            <Calendar size={16} className="purple" />
          </div>
          <div className="rfr-input-block">
            <span className="t-label muted">Travel Date</span>
            <select
              className="route-select"
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
            >
              <option value="Today">Today</option>
              <option value="Tomorrow">Tomorrow</option>
              <option value="This Weekend">This Weekend</option>
            </select>
          </div>
        </div>

        <Button
          block
          size="lg"
          className="btn-purple-glow route-find-btn"
          onClick={() => {
            toast({ title: 'Route Updated', text: `Searching for travelers heading to ${toCity}...` });
          }}
        >
          Find Travelers →
        </Button>
      </section>

      {/* People on this route list (Screen 5 in mockup) */}
      <section className="route-travelers-section">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 className="t-head" style={{ fontSize: 16 }}>People on this route</h2>
          <Button size="sm" variant="ghost" icon={Plus} onClick={() => setCreating(true)}>
            Create Post
          </Button>
        </div>

        <div className="route-travelers-list">
          {routeTravelers.map((p) => {
            const track = p.nowPlaying;
            return (
              <div key={p.id} className="route-traveler-card card">
                <div
                  className="rtc-avatar-wrap"
                  onClick={() => openPerson(p.id)}
                  role="button"
                  tabIndex={0}
                >
                  <img
                    src={p.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                    alt={p.name}
                    className="rtc-avatar"
                  />
                  {p.selfieVerified && <span className="rtc-verified-dot" />}
                </div>

                <div
                  className="rtc-info"
                  onClick={() => openPerson(p.id)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="rtc-name">{p.name}</div>
                  <div className="rtc-dest-sub">
                    Going to {p.journey?.to || toCity}
                    {p.purpose ? <span className="muted"> · {p.purpose}</span> : ''}
                  </div>
                  {track && (
                    <div className="rtc-track-line ellipsis">
                      <span className="purple">🎵</span> {track.title}
                    </div>
                  )}
                </div>

                <button
                  className="rtc-chat-circle-btn"
                  onClick={() => openChat(p.id)}
                  aria-label={`Chat with ${p.name}`}
                >
                  <MessageCircle size={18} />
                </button>
              </div>
            );
          })}

          {routeTravelers.length === 0 && (
            <div className="empty-route-notice card">
              <Compass size={32} className="purple" />
              <div className="t-head" style={{ marginTop: 8 }}>No other travelers found for this route yet</div>
              <p className="t-sub">Post your travel plan to let other passengers find you!</p>
              <Button size="sm" onClick={() => setCreating(true)} style={{ marginTop: 12 }}>
                Post to Board
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* "Create a Post" Bottom Sheet (Screen 10 in mockup) */}
      <Sheet open={creating} onClose={() => setCreating(false)} id="create-post-sheet">
        <div className="create-post-modal">
          <div className="cpm-header row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <button className="icon-btn sm is-ghost" onClick={() => setCreating(false)}>
              <X size={18} />
            </button>
            <h2 className="t-title" style={{ fontSize: 17 }}>Create a Post</h2>
            <button className="t-label mint mono" onClick={handlePostSubmit} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>
              Post
            </button>
          </div>

          <textarea
            className="cpm-textarea"
            placeholder="Heading to Darjeeling tomorrow. Anyone else going?"
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            rows={4}
          />

          <div className="cpm-tags-row">
            {POST_TAGS.map((t) => {
              const active = selectedTags.includes(t);
              return (
                <button
                  key={t}
                  className={`cpm-tag-btn ${active ? 'is-active' : ''}`}
                  onClick={() => toggleTag(t)}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <div className="cpm-footer-row row" style={{ justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
            <button className="cpm-attach-btn" title="Add Photo" onClick={() => toast({ title: 'Photo uploaded', text: 'Attached photo to travel post.' })}>
              <Image size={20} />
            </button>
            <Button size="sm" className="btn-mint-glow" onClick={handlePostSubmit}>
              Share with Route
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
