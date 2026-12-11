import { useEffect, useState } from 'react';
import { api, peso } from '../api';

export default function Reports() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [monthly, setMonthly] = useState([]);
  const [balances, setBalances] = useState([]);
  async function load(y = year) {
    const [monthRows, balanceRows] = await Promise.all([api(`/reports/monthly?year=${y}`), api('/payments/balances')]);
    setMonthly(monthRows); setBalances(balanceRows);
  }
  useEffect(() => { load(); }, []);
  return (
    <div className="page">
      <div className="page-heading"><h1>Reports</h1></div>
      <div className="toolbar"><label>Year<input type="number" value={year} onChange={e => setYear(e.target.value)} /></label><button className="btn" onClick={() => load(year)}>Load report</button></div>
      <div className="dashboard-grid">
        <section className="card"><h2>Monthly collections</h2>{monthly.map(row => <div className="list-row" key={row.period_month}><div><strong>{row.period_month}</strong><small>{row.count} payments</small></div><strong>{peso(row.total)}</strong></div>)}</section>
        <section className="card"><h2>Outstanding balances</h2>{balances.filter(row => row.balance > 0).map(row => <div className="list-row" key={row.tenant_id}><div><strong>{row.full_name}</strong><small>Room {row.room_number || '-'}</small></div><strong className="danger">{peso(row.balance)}</strong></div>)}</section>
      </div>
    </div>
  );
}
