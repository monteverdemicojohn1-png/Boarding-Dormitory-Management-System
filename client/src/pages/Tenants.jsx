import { useEffect, useState } from 'react';
import { api, peso } from '../api';

export default function Tenants() {
  const [rows, setRows] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState({ full_name: '', contact_number: '', email: '', guardian_name: '', guardian_contact: '', room_id: '', move_in_date: '' });

  async function load(query = '') {
    const [tenants, roomRows] = await Promise.all([api(`/tenants?q=${encodeURIComponent(query)}&status=active`), api('/rooms')]);
    setRows(tenants); setRooms(roomRows);
  }
  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    await api('/tenants', { method: 'POST', body: JSON.stringify(form) });
    setForm({ full_name: '', contact_number: '', email: '', guardian_name: '', guardian_contact: '', room_id: '', move_in_date: '' });
    load(q);
  }
  async function moveOut(id) {
    if (confirm('Move this tenant out?')) { await api(`/tenants/${id}/move-out`, { method: 'POST' }); load(q); }
  }
  async function createAccount(row) {
    const username = prompt(`Create tenant portal username for ${row.full_name}:`, row.full_name.toLowerCase().replace(/[^a-z0-9]/g, '.'));
    if (!username) return;
    const password = prompt('Temporary password (minimum 6 characters):');
    if (!password) return;
    try {
      await api(`/tenants/${row.id}/account`, { method: 'POST', body: JSON.stringify({ username, password }) });
      alert(`Tenant portal account created for ${username}`);
    } catch (err) { alert(err.message); }
  }

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">Residents</p><h1>Tenants</h1></div></div>
      <form className="card form-grid" onSubmit={submit}>
        {[
          ['Full name','full_name','text'], ['Contact number','contact_number','text'], ['Email','email','email'],
          ['Guardian name','guardian_name','text'], ['Guardian contact','guardian_contact','text'], ['Move-in date','move_in_date','date']
        ].map(([label, name, type]) => (
          <label key={name}>{label}<input type={type} value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} required={name === 'full_name' || name === 'move_in_date'} /></label>
        ))}
        <label>Room<select value={form.room_id} onChange={e => setForm({ ...form, room_id: e.target.value })} required><option value="">Select room</option>{rooms.map(r => <option key={r.id} value={r.id}>{r.room_number} ({r.occupants}/{r.capacity})</option>)}</select></label>
        <button className="btn primary" type="submit">Add tenant</button>
      </form>
      <div className="toolbar"><input placeholder="Search tenants or rooms..." value={q} onChange={e => setQ(e.target.value)} /><button className="btn" onClick={() => load(q)}>Search</button></div>
      <div className="table-wrap"><table><thead><tr><th>Tenant</th><th>Room</th><th>Contact</th><th>Balance</th><th></th></tr></thead><tbody>
        {rows.map(row => <tr key={row.id}><td><strong>{row.full_name}</strong></td><td>{row.room_number || '-'}</td><td>{row.contact_number || '-'}</td><td>{peso(row.balance)}</td><td><div className="actions"><button className="btn" onClick={() => createAccount(row)}>Portal account</button><button className="btn danger-outline" onClick={() => moveOut(row.id)}>Move out</button></div></td></tr>)}
      </tbody></table></div>
    </div>
  );
}
