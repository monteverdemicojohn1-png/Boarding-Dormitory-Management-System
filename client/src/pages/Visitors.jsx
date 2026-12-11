import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Visitors() {
  const [rows, setRows] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [status, setStatus] = useState('all');
  const [form, setForm] = useState({ visitor_name: '', contact_number: '', tenant_id: '', purpose: '' });
  async function load(filter = status) {
    const [visitors, tenantRows] = await Promise.all([api(`/visitors?status=${filter}`), api('/tenants?status=active')]);
    setRows(visitors); setTenants(tenantRows);
  }
  useEffect(() => { load('all'); }, []);
  async function submit(e) {
    e.preventDefault();
    await api('/visitors', { method: 'POST', body: JSON.stringify(form) });
    setForm({ visitor_name: '', contact_number: '', tenant_id: '', purpose: '' });
    load(status);
  }
  async function depart(id) { await api(`/visitors/${id}/depart`, { method: 'PATCH' }); load(status); }
  return (
    <div className="page">
      <div className="page-heading"><h1>Visitor log</h1></div>
      <form className="card form-grid" onSubmit={submit}>
        <label>Visitor name<input value={form.visitor_name} onChange={e => setForm({ ...form, visitor_name: e.target.value })} required /></label>
        <label>Contact number<input value={form.contact_number} onChange={e => setForm({ ...form, contact_number: e.target.value })} /></label>
        <label>Visiting tenant<select value={form.tenant_id} onChange={e => setForm({ ...form, tenant_id: e.target.value })}><option value="">No tenant selected</option>{tenants.map(t => <option value={t.id} key={t.id}>{t.full_name}</option>)}</select></label>
        <label>Purpose<input value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })} /></label>
        <button className="btn primary" type="submit">Check in visitor</button>
      </form>
      <div className="toolbar"><select value={status} onChange={e => { setStatus(e.target.value); load(e.target.value); }}><option value="all">All visitors</option><option value="inside">Currently inside</option><option value="departed">Checked out</option></select></div>
      <div className="table-wrap"><table><thead><tr><th>Visitor</th><th>Tenant / Room</th><th>Purpose</th><th>Arrived</th><th>Departed</th><th></th></tr></thead><tbody>
        {rows.map(row => <tr key={row.id}><td><strong>{row.visitor_name}</strong><small>{row.contact_number || ''}</small></td><td>{row.tenant_name || 'No tenant'} / {row.room_number || '-'}</td><td>{row.purpose || '-'}</td><td>{new Date(row.arrived_at).toLocaleString()}</td><td>{row.departed_at ? new Date(row.departed_at).toLocaleString() : 'Inside'}</td><td>{!row.departed_at && <button className="btn" onClick={() => depart(row.id)}>Check out</button>}</td></tr>)}
      </tbody></table></div>
    </div>
  );
}
