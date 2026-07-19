import { useEffect, useState } from 'react';
import { api, getToken } from '../api';
import { Badge, SEV, SEV_LABEL } from '../components/RiskDisplay';
import { Icon } from '../components/icons';
import { useToast } from '../context/ToastContext';

export default function Admin() {
  const [analytics, setAnalytics] = useState(null);
  const [rows, setRows] = useState([]);
  const [reports, setReports] = useState([]);
  const toast = useToast();

  async function refresh() {
    const [a, o, r] = await Promise.all([api.analytics(), api.listOverrides(), api.listReports()]);
    setAnalytics(a);
    setRows(o.rows);
    setReports(r.reports);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleOverrideChange(slug, category, value) {
    await api.setOverride(slug, { [category]: Number(value) });
    toast('Risk classification updated.');
    refresh();
  }

  async function handleDownloadReport() {
    const res = await fetch(api.reportDownloadUrl(), {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) {
      toast('Could not generate report.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `riskglass-analytics-report-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Analytics report downloaded.');
  }

  if (!analytics) return <div className="page">Loading admin panel…</div>;

  const dist = analytics.distribution;
  const maxDist = Math.max(dist[1], dist[2], dist[3], 1);

  const kpis = [
    ['Destinations monitored', analytics.destinationsMonitored],
    ['Active subscriptions', analytics.activeSubscriptions],
    ['Registered users', analytics.registeredUsers],
    ['Alert delivery success rate', analytics.alertDeliverySuccessRate],
    ['Risk update accuracy (est.)', analytics.riskUpdateAccuracy],
    ['Open user reports', analytics.openReports],
  ];

  return (
    <div className="page">
      <div className="page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="eyebrow">Admin panel</div>
          <h1 className="page-title">System overview</h1>
          <p className="page-desc">Monitor feeds, adjust risk classifications manually, and review traveler reports.</p>
        </div>
        <button className="btn btn-dark" style={{ display: 'flex', alignItems: 'center', gap: 8 }} onClick={handleDownloadReport}>
          <Icon.Download style={{ width: 16, height: 16 }} /> Generate analytics report
        </button>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 22 }}>
        {kpis.map(([label, val]) => (
          <div className="card" key={label}>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, marginBottom: 6 }}>{label}</div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 24, fontWeight: 600 }}>{val}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div style={{ fontWeight: 600, marginBottom: 14 }}>Risk distribution across monitored destinations</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 22, height: 120 }}>
          {[1, 2, 3].map((s) => (
            <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: 1 }}>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--muted)' }}>{dist[s]}</div>
              <div
                style={{
                  width: '100%',
                  maxWidth: 60,
                  height: Math.max(6, (dist[s] / maxDist) * 90),
                  background: `var(--${SEV[s]})`,
                  borderRadius: '5px 5px 0 0',
                }}
              />
              <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{SEV_LABEL[s]}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ fontWeight: 600, color: 'var(--glass)', marginBottom: 10 }}>Manual risk overrides</div>
      <div className="card" style={{ marginBottom: 22, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 620 }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '6px 8px' }}>Destination</th>
              <th>Weather</th>
              <th>Health</th>
              <th>Political</th>
              <th>Disaster</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug} style={{ borderTop: '1px solid var(--line)' }}>
                <td style={{ padding: 8, fontWeight: 600 }}>{row.name}</td>
                {['weather', 'health', 'political', 'disaster'].map((cat) => (
                  <td key={cat} style={{ padding: 8 }}>
                    <select
                      value={row.effective[cat]}
                      onChange={(e) => handleOverrideChange(row.slug, cat, e.target.value)}
                      style={{ width: 110, padding: '5px 8px', fontSize: 12 }}
                    >
                      <option value={1}>Low</option>
                      <option value={2}>Moderate</option>
                      <option value={3}>High</option>
                    </select>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ fontWeight: 600, color: 'var(--glass)', marginBottom: 10 }}>User reports</div>
      <div className="card">
        {reports.length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: 13 }}>No reports submitted yet.</div>
        ) : (
          reports.map((r) => (
            <div key={r._id} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 13 }}>
                  <b>{r.destinationSlug}</b> — {r.message}
                </div>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                  {r.user?.name || 'Unknown'} · {new Date(r.createdAt).toLocaleString()}
                </div>
              </div>
              <span className={`badge badge-${r.status === 'open' ? 'moderate' : 'low'}`}>{r.status}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
