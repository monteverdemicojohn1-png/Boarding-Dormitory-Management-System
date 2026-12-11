import { useEffect, useState } from 'react';
import { api, peso } from '../api';

export default function Rooms() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ room_number: '', capacity: 2, monthly_rent: '' });
  async function load() { setRows(await api('/rooms')); }
  useEffect(() => { load(); }, []);
  async function submit(e) {
    e.preventDefault();
    await api('/rooms', { method: 'POST', body: JSON.stringify(form) });
    setForm({ room_number: '', capacity: 2, monthly_rent: '' });
    load();
  }
  async function maintenance(room) {
    await api(`/rooms/${room.id}`, { method: 'PATCH', body: JSON.stringify({ status: room.status === 'maintenance' ? 'vacant' : 'maintenance' }) });
    load();
  }

  return (
    <div className="page">
      <div className="page-heading"><h1>Rooms</h1></div>
      <form className="card form-grid compact" onSubmit={submit}>
        <label>Room number<input value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })} required /></label>
        <label>Capacity<input type="number" min="1" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} required /></label>
        <label>Monthly rent<input type="number" min="1" value={form.monthly_rent} onChange={e => setForm({ ...form, monthly_rent: e.target.value })} required /></label>
        <button className="btn primary" type="submit">Add room</button>
      </form>
      <div className="room-grid">{rows.map(room => (
        <div className="card room-card" key={room.id}>
          <div className="room-top"><h2>Room {room.room_number}</h2><span className={`badge ${room.status}`}>{room.status}</span></div>
          <p>{room.occupants}/{room.capacity} occupants</p><strong>{peso(room.monthly_rent)} / month</strong>
          <small>{room.tenant_names || 'No assigned tenants'}</small>
          <button className="btn" onClick={() => maintenance(room)}>{room.status === 'maintenance' ? 'End maintenance' : 'Set maintenance'}</button>
        </div>
      ))}</div>
    </div>
  );
}
