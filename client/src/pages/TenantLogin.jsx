import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, setTenantToken } from '../api';

export default function TenantLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setError('');
    try {
      const data = await api('/tenant/login', { tenant: true, method: 'POST', body: JSON.stringify({ username, password }) });
      setTenantToken(data.token);
      navigate('/tenant');
    } catch (err) { setError(err.message); }
  }
  return (
    <main className="auth-page">
      <form className="card auth-card" onSubmit={submit}>
        <span className="brand-mark">BD</span><h1>Tenant portal</h1>
        {error && <div className="alert error">{error}</div>}
        <label>Username<input value={username} onChange={e => setUsername(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        <button className="btn primary" type="submit">Sign in</button>
        <Link className="auth-link" to="/login">Administrator login</Link>
      </form>
    </main>
  );
}
