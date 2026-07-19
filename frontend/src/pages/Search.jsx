import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { Badge } from '../components/RiskDisplay';
import { Icon } from '../components/icons';

export default function Search() {
  const [query, setQuery] = useState('');
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const handle = setTimeout(() => {
      setLoading(true);
      api
        .listDestinations(query)
        .then((data) => setDestinations(data.destinations))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(handle);
  }, [query]);

  return (
    <div className="page">
      <div className="page-head">
        <div className="eyebrow">Destination search</div>
        <h1 className="page-title">Where are you headed?</h1>
        <p className="page-desc">Search any monitored destination to pull a full weather, health, political and hazard risk briefing.</p>
      </div>

      <div style={{ marginBottom: 22 }}>
        <input
          placeholder="Search a city or country…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ padding: '14px 16px', fontSize: 15 }}
        />
      </div>

      {loading ? (
        <div style={{ color: 'var(--muted-light)', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>Loading destinations…</div>
      ) : destinations.length === 0 ? (
        <div className="card empty">
          <Icon.Search style={{ color: 'var(--muted-light)' }} />
          <div className="empty-title">No matches</div>
          <div className="empty-desc">Try another city or country name.</div>
        </div>
      ) : (
        <div className="grid grid-3">
          {destinations.map((d) => (
            <div className="card" key={d.slug} style={{ cursor: 'pointer' }} onClick={() => navigate(`/dashboard?slug=${d.slug}`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontFamily: 'Zilla Slab, serif', fontWeight: 600, fontSize: 17 }}>{d.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{d.country}</div>
                </div>
                <Badge severity={d.overall} />
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>{d.descriptions.political}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
