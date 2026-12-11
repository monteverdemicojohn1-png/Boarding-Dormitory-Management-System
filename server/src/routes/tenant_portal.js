import { Router } from 'express';
import { pool } from '../db.js';
import { verifyPassword, hashPassword, createTenantSession, requireTenantAuth, extractToken, destroySession } from '../auth.js';
import { wrap, balanceFor } from '../helpers.js';

const router = Router();

router.post('/login', wrap(async (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const [rows] = await pool.query(
    `SELECT a.*, t.full_name, t.status, t.room_id, t.move_in_date, t.move_out_date,
            r.room_number, r.monthly_rent
     FROM tenant_accounts a JOIN tenants t ON t.id = a.tenant_id
     LEFT JOIN rooms r ON r.id = t.room_id
     WHERE a.username = ?`,
    [username]
  );
  if (!rows.length || rows[0].status !== 'active' || !verifyPassword(password, rows[0].password_hash)) {
    return res.status(401).json({ error: 'Invalid tenant account or password.' });
  }
  res.json({ token: createTenantSession(rows[0].tenant_id), name: rows[0].full_name });
}));

router.post('/logout', requireTenantAuth, (req, res) => {
  const token = extractToken(req);
  if (token) destroySession(token);
  res.json({ ok: true });
});

router.post('/account', requireTenantAuth, wrap(async (req, res) => {
  const { username, password } = req.body || {};
  if (!String(username || '').trim() || !String(password || '').trim()) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  if (String(password).length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  await pool.query(
    'INSERT INTO tenant_accounts (tenant_id, username, password_hash) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE username = VALUES(username), password_hash = VALUES(password_hash)',
    [req.tenantId, username.trim(), hashPassword(password)]
  );
  res.json({ ok: true });
}));

router.get('/me', requireTenantAuth, wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT t.*, r.room_number, r.monthly_rent
     FROM tenants t LEFT JOIN rooms r ON r.id = t.room_id WHERE t.id = ?`,
    [req.tenantId]
  );
  if (!rows.length) return res.status(404).json({ error: 'Tenant not found.' });
  const tenant = rows[0];
  const balance = await balanceFor(tenant);
  const [payments] = await pool.query('SELECT * FROM payments WHERE tenant_id = ? ORDER BY paid_at DESC', [tenant.id]);
  const [maintenance] = await pool.query(
    'SELECT * FROM maintenance_requests WHERE tenant_id = ? ORDER BY requested_at DESC',
    [tenant.id]
  );
  res.json({ tenant, balance, payments, maintenance });
}));

router.post('/maintenance', requireTenantAuth, wrap(async (req, res) => {
  const { category = 'general', description, priority = 'normal' } = req.body || {};
  if (!String(description || '').trim()) return res.status(400).json({ error: 'Description is required.' });
  const [tenantRows] = await pool.query('SELECT room_id FROM tenants WHERE id = ?', [req.tenantId]);
  if (!tenantRows.length) return res.status(404).json({ error: 'Tenant not found.' });
  const [result] = await pool.query(
    `INSERT INTO maintenance_requests (tenant_id, room_id, category, description, priority)
     VALUES (?, ?, ?, ?, ?)`,
    [req.tenantId, tenantRows[0].room_id, category, description.trim(), ['low','normal','high','urgent'].includes(priority) ? priority : 'normal']
  );
  res.status(201).json({ id: result.insertId });
}));

export default router;
