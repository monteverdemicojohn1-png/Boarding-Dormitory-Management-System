import { useEffect, useState } from 'react';
import { api, peso } from '../api';

export default function Payments() {
  const [rows, setRows] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [form, setForm] = useState({ tenant_id: '', amount: '', method: 'cash', gcash_reference: '', period_month: new Date().toISOString().slice(0, 7), notes: '' });
  async function load() {
    const [payments, tenantRows] = await Promise.all([api('/payments'), api('/tenants?status=active')]);
    setRows(payments); setTenants(tenantRows);
  }
  useEffect(() => { load(); }, []);
  async function save(e) {
    e.preventDefault();
    await api('/payments', { method: 'POST', body: JSON.stringify(form) });
    setForm({ tenant_id: '', amount: '', method: 'cash', gcash_reference: '', period_month: new Date().toISOString().slice(0, 7), notes: '' });
    load();
  }
  return (
    <div className="page">
      <div className="page-heading"><h1>Payments</h1></div>
      <form className="card form-grid" onSubmit={save}>
        <label>Tenant<select value={form.tenant_id} onChange={e => setForm({ ...form, tenant_id: e.target.value })} required><option value="">Select tenant</option>{tenants.map(t => <option value={t.id} key={t.id}>{t.full_name}</option>)}</select></label>
        <label>Amount<input type="number" min="0.01" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required /></label>
        <label>Method<select value={form.method} onChange={e => setForm({ ...form, method: e.target.value })}><option value="cash">Cash</option><option value="gcash">GCash</option></select></label>
        {form.method === 'gcash' && <label>GCash reference<input value={form.gcash_reference} onChange={e => setForm({ ...form, gcash_reference: e.target.value })} required /></label>}
        <label>Billing month<input type="month" value={form.period_month} onChange={e => setForm({ ...form, period_month: e.target.value })} required /></label>
        <label>Notes<input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label>
        <button className="btn primary" type="submit">Record payment</button>
      </form>
      <div className="table-wrap"><table><thead><tr><th>Tenant</th><th>Month</th><th>Method</th><th>Amount</th><th>Date</th></tr></thead><tbody>
        {rows.map(row => <tr key={row.id}><td>{row.full_name}</td><td>{row.period_month}</td><td>{row.method.toUpperCase()}</td><td><strong>{peso(row.amount)}</strong></td><td>{new Date(row.paid_at).toLocaleString()}</td></tr>)}
      </tbody></table></div>
    </div>
  );
}
