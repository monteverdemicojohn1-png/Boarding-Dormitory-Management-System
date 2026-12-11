import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, setToken } from '../api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      setToken(data.token);
      navigate('/');
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="auth-page">
      <form className="card auth-card" onSubmit={submit}>
        <span className="brand-mark">BD</span>
        <h1>Administrator login</h1>
        {error && <div className="alert error">{error}</div>}
        <label>Username<input value={username} onChange={e => setUsername(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        <button className="btn primary" type="submit">Sign in</button>
        <Link className="auth-link" to="/tenant-login">Tenant login</Link>
      </form>
    </main>
  );
}
