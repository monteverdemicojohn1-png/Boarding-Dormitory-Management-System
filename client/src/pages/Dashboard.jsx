import { useEffect, useState } from 'react';
import { api, peso } from '../api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [overdue, setOverdue] = useState([]);
  const [maintenance, setMaintenance] = useState([]);

  useEffect(() => {
    Promise.all([
      api('/dashboard'),
      api('/overdue'),
      api('/maintenance?status=open')
    ]).then(([dashboard, overdueRows, maintenanceRows]) => {
      setData(dashboard);
      setOverdue(overdueRows);
      setMaintenance(maintenanceRows);
    }).catch(() => {});
  }, []);

  if (!data) return <div className="page"><p>Loading dashboard...</p></div>;
  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">Overview</p><h1>Dashboard</h1></div></div>
      <div className="stats-grid">
        <div className="stat"><span>Active tenants</span><strong>{data.activeTenants}</strong></div>
        <div className="stat"><span>Collected this month</span><strong>{peso(data.collectedThisMonth)}</strong></div>
        <div className="stat"><span>Outstanding rent</span><strong>{peso(data.outstanding)}</strong></div>
        <div className="stat warning"><span>Overdue tenants</span><strong>{overdue.length}</strong></div>
      </div>
      <div className="dashboard-grid">
        <section className="card">
          <h2>Overdue balances</h2>
          {overdue.length ? overdue.slice(0, 8).map(row => (
            <div className="list-row" key={row.id}>
              <div><strong>{row.full_name}</strong><small>Room {row.room_number || 'Unassigned'}</small></div>
              <strong className="danger">{peso(row.balance)}</strong>
            </div>
          )) : <p className="muted">No overdue balances.</p>}
        </section>
        <section className="card">
          <h2>Open maintenance</h2>
          {maintenance.length ? maintenance.slice(0, 8).map(row => (
            <div className="list-row" key={row.id}>
              <div><strong>{row.category}</strong><small>{row.description}</small></div>
              <span className={`badge ${row.priority}`}>{row.priority}</span>
            </div>
          )) : <p className="muted">No open maintenance requests.</p>}
        </section>
      </div>
    </div>
  );
}
