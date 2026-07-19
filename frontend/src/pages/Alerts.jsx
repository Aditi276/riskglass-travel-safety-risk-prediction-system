import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { Badge, SEV, SEV_LABEL } from '../components/RiskDisplay';
import { Icon } from '../components/icons';

export default function Alerts() {
  const [subs, setSubs] = useState([]);
  const [destinationsBySlug, setDestinationsBySlug] = useState({});
  const [warnings, setWarnings] = useState([]);
  const [liveIndex, setLiveIndex] = useState(0);
  const [reminderDays, setReminderDays] = useState(3);
  const intervalRef = useRef(null);

  async function refresh() {
    const [subsRes, destRes, warnRes] = await Promise.all([
      api.listSubscriptions(),
      api.listDestinations(),
      api.liveWarnings(),
    ]);
    setSubs(subsRes.subscriptions);
    const map = {};
    destRes.destinations.forEach((d) => (map[d.slug] = d));
    setDestinationsBySlug(map);
    setWarnings(warnRes.warnings);
  }

  useEffect(() => {
    refresh();
    intervalRef.current = setInterval(() => {
      setLiveIndex((i) => i + 1);
      api.liveWarnings().then((data) => setWarnings(data.warnings));
    }, 7000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const tickerMsg = warnings.length
    ? `${warnings[liveIndex % warnings.length].destination}: ${warnings[liveIndex % warnings.length].category} risk currently ${SEV_LABEL[
        warnings[liveIndex % warnings.length].severity
      ].toLowerCase()}`
    : 'No elevated warnings across monitored destinations right now.';

  async function toggleField(sub, field, value) {
    const updated = await api.updateSubscription(sub._id, { [field]: value });
    setSubs((prev) => prev.map((s) => (s._id === sub._id ? updated.subscription : s)));
  }

  async function handleUnsub(sub) {
    await api.unsubscribe(sub._id);
    setSubs((prev) => prev.filter((s) => s._id !== sub._id));
  }

  return (
    <div className="page">
      <div className="page-head">
        <div className="eyebrow">Alerts &amp; notifications</div>
        <h1 className="page-title">Your alert settings</h1>
        <p className="page-desc">Manage which destinations notify you, and how, as conditions change.</p>
      </div>

      <div className="card" style={{ marginBottom: 18, display: 'flex', alignItems: 'center', gap: 12, background: 'var(--case-2)', borderColor: 'rgba(255,255,255,0.1)' }}>
        <span className="live-dot" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--brass-light)', marginBottom: 2 }}>
            Live · real-time destination monitoring
          </div>
          <div style={{ color: 'var(--glass)', fontSize: 13.5 }}>{tickerMsg}</div>
        </div>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10.5, color: 'var(--muted-light)', whiteSpace: 'nowrap' }}>updated moments ago</div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ fontWeight: 600, marginBottom: 12 }}>Pre-travel reminder window</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input type="range" min="1" max="14" value={reminderDays} onChange={(e) => setReminderDays(Number(e.target.value))} style={{ width: 220 }} />
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>{reminderDays} days before departure</span>
        </div>
      </div>

      <div style={{ fontWeight: 600, color: 'var(--glass)', marginBottom: 10 }}>Real-time destination warnings ({warnings.length})</div>
      <div className="card" style={{ marginBottom: 24, maxHeight: 220, overflowY: 'auto' }}>
        {warnings.length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: 13 }}>No destinations currently show elevated risk.</div>
        ) : (
          warnings.slice(0, 10).map((w, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
              <div style={{ fontSize: 13 }}>
                <b>{w.destination}</b> — {w.category} warning active
              </div>
              <Badge severity={w.severity} />
            </div>
          ))
        )}
      </div>

      <div style={{ fontWeight: 600, color: 'var(--glass)', marginBottom: 10 }}>Subscribed destinations ({subs.length})</div>
      {subs.length === 0 ? (
        <div className="card empty">
          <Icon.Bell style={{ color: 'var(--muted-light)' }} />
          <div className="empty-title">No subscriptions yet</div>
          <div className="empty-desc">Open a destination's briefing and subscribe to start receiving alerts.</div>
        </div>
      ) : (
        <div className="grid grid-2">
          {subs.map((s) => {
            const dest = destinationsBySlug[s.destinationSlug];
            if (!dest) return null;
            return (
              <div className="card" key={s._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ fontWeight: 600 }}>{dest.name}</div>
                  <Badge severity={dest.overall} />
                </div>
                <div style={{ display: 'flex', gap: 16, fontSize: 12.5, color: 'var(--muted)', marginBottom: 10 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, textTransform: 'none', fontWeight: 400, fontSize: 12.5 }}>
                    <input type="checkbox" checked={s.email} onChange={(e) => toggleField(s, 'email', e.target.checked)} style={{ width: 'auto' }} /> Email
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, textTransform: 'none', fontWeight: 400, fontSize: 12.5 }}>
                    <input type="checkbox" checked={s.inapp} onChange={(e) => toggleField(s, 'inapp', e.target.checked)} style={{ width: 'auto' }} /> In-app
                  </label>
                </div>
                <button className="btn-ghost" onClick={() => handleUnsub(s)}>
                  Unsubscribe
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
