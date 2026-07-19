import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { Badge, RiskDial, Sparkline, SEV_LABEL } from '../components/RiskDisplay';
import { Icon } from '../components/icons';
import { useToast } from '../context/ToastContext';

const SOURCES = {
  weather: 'Weather Monitoring Network',
  health: 'Global Health Advisory Desk',
  political: 'Regional Stability Monitor',
  disaster: 'Natural Disaster Monitoring Network',
};

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [destinations, setDestinations] = useState([]);
  const [detail, setDetail] = useState(null);
  const [subs, setSubs] = useState([]);
  const toast = useToast();

  const selectedSlug = searchParams.get('slug') || 'paris';

  useEffect(() => {
    api.listDestinations().then((data) => setDestinations(data.destinations));
    api.listSubscriptions().then((data) => setSubs(data.subscriptions));
  }, []);

  useEffect(() => {
    api.getDestination(selectedSlug).then((data) => setDetail(data.destination));
  }, [selectedSlug]);

  if (!detail) return <div className="page">Loading briefing…</div>;

  const isSubscribed = subs.some((s) => s.destinationSlug === detail.slug);
  const cats = [
    { key: 'weather', label: 'Weather', icon: Icon.Cloud },
    { key: 'health', label: 'Health', icon: Icon.Pulse },
    { key: 'political', label: 'Political', icon: Icon.Flag },
    { key: 'disaster', label: 'Natural Disaster', icon: Icon.Hazard },
  ];

  async function handleSubscribe() {
    const existing = subs.find((s) => s.destinationSlug === detail.slug);
    if (existing) {
      await api.unsubscribe(existing._id);
      setSubs((prev) => prev.filter((s) => s._id !== existing._id));
      toast('Unsubscribed.');
    } else {
      const res = await api.subscribe(detail.slug);
      setSubs((prev) => [...prev, res.subscription]);
      toast('Subscribed to alerts.');
    }
  }

  async function handleSavePlan() {
    await api.addPlan({ destinationSlug: detail.slug, startDate: '', endDate: '' });
    toast('Saved to My Plans.');
  }

  async function handleReport() {
    const message = window.prompt('Describe the issue with this risk briefing:');
    if (!message) return;
    await api.submitReport({ destinationSlug: detail.slug, message });
    toast('Report submitted to admin.');
  }

  return (
    <div className="page">
      <div className="page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="eyebrow">Field briefing</div>
          <h1 className="page-title">
            {detail.name}, {detail.country}
          </h1>
          <p className="page-desc">Live-simulated briefing across weather, health, political and hazard categories.</p>
        </div>
        <select value={selectedSlug} onChange={(e) => setSearchParams({ slug: e.target.value })} style={{ width: 220 }}>
          {destinations.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}, {d.country}
            </option>
          ))}
        </select>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap', marginBottom: 18 }}>
        <RiskDial severity={detail.overall} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: 4 }}>
            Overall safety risk
          </div>
          <div style={{ fontFamily: 'Zilla Slab, serif', fontSize: 26, fontWeight: 600, marginBottom: 10 }}>{SEV_LABEL[detail.overall]} risk</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-dark btn-sm" onClick={handleSubscribe}>
              {isSubscribed ? 'Subscribed ✓' : 'Subscribe to alerts'}
            </button>
            <button className="btn btn-outline btn-sm" onClick={handleSavePlan}>
              Save travel plan
            </button>
            <button className="btn-ghost" onClick={handleReport}>
              Report an issue
            </button>
          </div>
        </div>
        <div style={{ minWidth: 180 }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: 6 }}>
            30-day trend
          </div>
          <Sparkline points={detail.trend} />
        </div>
      </div>

      <div className="grid grid-4">
        {cats.map((c) => (
          <div className="card" key={c.key}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--brass)' }}>
                <c.icon style={{ width: 18, height: 18 }} />
                <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>{c.label}</span>
              </div>
              <Badge severity={detail.risk[c.key]} />
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.55, marginBottom: 12 }}>{detail.descriptions[c.key]}</p>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 10,
                color: 'var(--muted-light)',
                borderTop: '1px solid var(--line)',
                paddingTop: 8,
              }}
            >
              <span>{SOURCES[c.key]}</span>
              <span>Updated today</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
