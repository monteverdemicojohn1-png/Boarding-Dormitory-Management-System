import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Maintenance() {
  const [rows, setRows] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [status, setStatus] = useState('all');
  const [form, setForm] = useState({ tenant_id: '', room_id: '', category: 'general', description: '', priority: 'normal', estimated_cost: '' });
  async function load(filter = status) {
    const [requests, tenantRows, roomRows] = await Promise.all([api(`/maintenance?status=${filter}`), api('/tenants?status=active'), api('/rooms')]);
    setRows(requests); setTenants(tenantRows); setRooms(roomRows);
  }
  useEffect(() => { load('all'); }, []);
  async function submit(e) {
    e.preventDefault();
    await api('/maintenance', { method: 'POST', body: JSON.stringify(form) });
    setForm({ tenant_id: '', room_id: '', category: 'general', description: '', priority: 'normal', estimated_cost: '' });
    load(status);
  }
  async function update(row, newStatus) {
    await api(`/maintenance/${row.id}`, { method: 'PATCH', body: JSON.stringify({ status: newStatus, estimated_cost: row.estimated_cost, resolution: row.resolution }) });
    load(status);
  }
  return (
    <div className="page">
      <div className="page-heading"><h1>Maintenance</h1></div>
      <form className="card form-grid" onSubmit={submit}>
        <label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="general">General</option><option value="plumbing">Plumbing</option><option value="electrical">Electrical</option><option value="appliance">Appliance</option><option value="structural">Structural</option></select></label>
        <label>Tenant<select value={form.tenant_id} onChange={e => setForm({ ...form, tenant_id: e.target.value })}><option value="">None</option>{tenants.map(t => <option value={t.id} key={t.id}>{t.full_name}</option>)}</select></label>
        <label>Room<select value={form.room_id} onChange={e => setForm({ ...form, room_id: e.target.value })}><option value="">None</option>{rooms.map(r => <option value={r.id} key={r.id}>{r.room_number}</option>)}</select></label>
        <label>Priority<select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
        <label className="wide">Description<textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required /></label>
        <button className="btn primary" type="submit">Create request</button>
      </form>
      <div className="toolbar"><select value={status} onChange={e => { setStatus(e.target.value); load(e.target.value); }}><option value="all">All requests</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="cancelled">Cancelled</option></select></div>
      <div className="request-grid">{rows.map(row => (
        <div className="card request-card" key={row.id}>
          <div className="room-top"><strong>{row.category}</strong><span className={`badge ${row.priority}`}>{row.priority}</span></div>
          <p>{row.description}</p><small>Room {row.room_number || '-'} · {row.tenant_name || 'Property'}</small>
          <div className="actions">
            {row.status !== 'in_progress' && row.status !== 'resolved' && <button className="btn" onClick={() => update(row, 'in_progress')}>Start</button>}
            {row.status !== 'resolved' && <button className="btn primary" onClick={() => update(row, 'resolved')}>Resolve</button>}
          </div>
        </div>
      ))}</div>
    </div>
  );
}
