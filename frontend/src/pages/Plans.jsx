import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { Badge } from '../components/RiskDisplay';
import { Icon } from '../components/icons';
import { useToast } from '../context/ToastContext';

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [form, setForm] = useState({ destinationSlug: '', startDate: '', endDate: '' });
  const navigate = useNavigate();
  const toast = useToast();

  async function refresh() {
    const [plansRes, destRes] = await Promise.all([api.listPlans(), api.listDestinations()]);
    setPlans(plansRes.plans);
    setDestinations(destRes.destinations);
    if (!form.destinationSlug && destRes.destinations.length) {
      setForm((f) => ({ ...f, destinationSlug: destRes.destinations[0].slug }));
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAdd() {
    if (!form.destinationSlug) return;
    await api.addPlan(form);
    toast('Travel plan saved.');
    refresh();
  }

  async function handleDelete(id) {
    await api.deletePlan(id);
    setPlans((prev) => prev.filter((p) => p._id !== id));
  }

  const destBySlug = Object.fromEntries(destinations.map((d) => [d.slug, d]));

  return (
    <div className="page">
      <div className="page-head">
        <div className="eyebrow">Travel plans</div>
        <h1 className="page-title">My travel plans</h1>
        <p className="page-desc">Save upcoming trips to track their safety risk over time.</p>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div style={{ fontWeight: 600, marginBottom: 12 }}>Add a plan</div>
        <div className="grid grid-3">
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Destination</label>
            <select value={form.destinationSlug} onChange={(e) => setForm({ ...form, destinationSlug: e.target.value })}>
              {destinations.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}, {d.country}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Start date</label>
            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>End date</label>
            <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
        </div>
        <button className="btn btn-primary btn-sm" style={{ marginTop: 14 }} onClick={handleAdd}>
          Save plan
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="card empty">
          <Icon.Suitcase style={{ color: 'var(--muted-light)' }} />
          <div className="empty-title">No saved plans</div>
          <div className="empty-desc">Add your first trip above to track destination risk before you travel.</div>
        </div>
      ) : (
        <div className="grid grid-2">
          {plans.map((p) => {
            const dest = destBySlug[p.destinationSlug];
            if (!dest) return null;
            return (
              <div className="card" key={p._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontFamily: 'Zilla Slab, serif', fontSize: 16 }}>{dest.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {p.startDate || '—'} → {p.endDate || '—'}
                    </div>
                  </div>
                  <Badge severity={dest.overall} />
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                  <button className="btn-ghost" onClick={() => navigate(`/dashboard?slug=${dest.slug}`)}>
                    View briefing
                  </button>
                  <button className="btn-ghost" style={{ color: 'var(--high)' }} onClick={() => handleDelete(p._id)}>
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
