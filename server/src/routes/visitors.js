import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../auth.js';
import { wrap } from '../helpers.js';

const router = Router();
router.use(requireAuth);

router.get('/', wrap(async (req, res) => {
  const { status = 'all' } = req.query;
  let sql = `SELECT v.*, t.full_name AS tenant_name, r.room_number
    FROM visitors v LEFT JOIN tenants t ON t.id = v.tenant_id
    LEFT JOIN rooms r ON r.id = t.room_id WHERE 1=1`;
  const params = [];
  if (status === 'inside') sql += ' AND v.departed_at IS NULL';
  if (status === 'departed') sql += ' AND v.departed_at IS NOT NULL';
  sql += ' ORDER BY v.arrived_at DESC LIMIT 500';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
}));

router.post('/', wrap(async (req, res) => {
  const { tenant_id = null, visitor_name, contact_number = '', purpose = '' } = req.body || {};
  if (!String(visitor_name || '').trim()) return res.status(400).json({ error: 'Visitor name is required.' });
  if (tenant_id) {
    const [tenants] = await pool.query('SELECT id FROM tenants WHERE id = ?', [tenant_id]);
    if (!tenants.length) return res.status(400).json({ error: 'Tenant not found.' });
  }
  const [result] = await pool.query(
    'INSERT INTO visitors (tenant_id, visitor_name, contact_number, purpose, recorded_by) VALUES (?, ?, ?, ?, ?)',
    [tenant_id || null, visitor_name.trim(), contact_number, purpose, req.adminId]
  );
  res.status(201).json({ id: result.insertId });
}));

router.patch('/:id/depart', wrap(async (req, res) => {
  const [result] = await pool.query('UPDATE visitors SET departed_at = CURRENT_TIMESTAMP WHERE id = ? AND departed_at IS NULL', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Visitor is already checked out or not found.' });
  res.json({ ok: true });
}));

export default router;
