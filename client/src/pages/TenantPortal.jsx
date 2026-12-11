import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api, peso, getTenantToken, setTenantToken } from '../api';

export default function TenantPortal() {
  const [data, setData] = useState(null);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const navigate = useNavigate();
  async function load() {
    try { setData(await api('/tenant/me', { tenant: true })); } catch (_) {}
  }
  useEffect(() => { load(); }, []);
  if (!getTenantToken()) return <Navigate to="/tenant-login" replace />;

  async function submit(e) {
    e.preventDefault();
    await api('/tenant/maintenance', { tenant: true, method: 'POST', body: JSON.stringify({ category, description }) });
    setDescription('');
    load();
  }
  async function logout() {
    try { await api('/tenant/logout', { tenant: true, method: 'POST' }); } catch (_) {}
    setTenantToken(null); navigate('/tenant-login');
  }
  if (!data) return <div className="auth-page"><p>Loading tenant account...</p></div>;
  const { tenant, balance, payments, maintenance } = data;
  return (
    <main className="tenant-page">
      <header className="tenant-header"><div><span className="brand-mark">BD</span><strong>Tenant portal</strong></div><button className="btn" onClick={logout}>Log out</button></header>
      <div className="tenant-content">
        <div className="page-heading"><div><p className="eyebrow">Welcome</p><h1>{tenant.full_name}</h1></div></div>
        <div className="stats-grid">
          <div className="stat"><span>Room</span><strong>{tenant.room_number || 'Unassigned'}</strong></div>
          <div className="stat"><span>Monthly rent</span><strong>{peso(tenant.monthly_rent)}</strong></div>
          <div className={`stat ${balance.balance > 0 ? 'warning' : ''}`}><span>Outstanding balance</span><strong>{peso(balance.balance)}</strong></div>
        </div>
        <div className="dashboard-grid">
          <section className="card"><h2>Payment history</h2>{payments.length ? payments.map(row => <div className="list-row" key={row.id}><div><strong>{peso(row.amount)}</strong><small>{row.period_month} · {row.method.toUpperCase()}</small></div><small>{new Date(row.paid_at).toLocaleDateString()}</small></div>) : <p className="muted">No payments recorded.</p>}</section>
          <section className="card">
            <h2>Maintenance requests</h2>
            <form className="stack" onSubmit={submit}>
              <label>Category<select value={category} onChange={e => setCategory(e.target.value)}><option value="general">General</option><option value="plumbing">Plumbing</option><option value="electrical">Electrical</option><option value="appliance">Appliance</option><option value="structural">Structural</option></select></label>
              <label>Issue<textarea value={description} onChange={e => setDescription(e.target.value)} required /></label>
              <button className="btn primary" type="submit">Submit request</button>
            </form>
            {maintenance.map(row => <div className="list-row" key={row.id}><div><strong>{row.category}</strong><small>{row.description}</small></div><span className={`badge ${row.status}`}>{row.status.replace('_', ' ')}</span></div>)}
          </section>
        </div>
      </div>
    </main>
  );
}
