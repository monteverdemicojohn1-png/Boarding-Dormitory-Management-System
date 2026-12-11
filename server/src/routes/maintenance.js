import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../auth.js';
import { wrap, round2 } from '../helpers.js';

const router = Router();
router.use(requireAuth);

router.get('/', wrap(async (req, res) => {
  const { status = 'all', priority = '' } = req.query;
  let sql = `SELECT m.*, t.full_name AS tenant_name, r.room_number
    FROM maintenance_requests m LEFT JOIN tenants t ON t.id = m.tenant_id
    LEFT JOIN rooms r ON r.id = m.room_id WHERE 1=1`;
  const params = [];
  if (status !== 'all') { sql += ' AND m.status = ?'; params.push(status); }
  if (priority) { sql += ' AND m.priority = ?'; params.push(priority); }
  sql += ' ORDER BY FIELD(m.priority, "urgent","high","normal","low"), m.requested_at DESC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
}));

router.post('/', wrap(async (req, res) => {
  const { tenant_id = null, room_id = null, category = 'general', description, priority = 'normal', estimated_cost = null } = req.body || {};
  if (!String(description || '').trim()) return res.status(400).json({ error: 'Description is required.' });
  if (!['low', 'normal', 'high', 'urgent'].includes(priority)) return res.status(400).json({ error: 'Invalid priority.' });
  const cost = estimated_cost === '' || estimated_cost == null ? null : round2(Number(estimated_cost));
  if (cost !== null && (Number.isNaN(cost) || cost < 0)) return res.status(400).json({ error: 'Invalid estimated cost.' });
  const [result] = await pool.query(
    `INSERT INTO maintenance_requests (tenant_id, room_id, category, description, priority, estimated_cost)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [tenant_id || null, room_id || null, category, description.trim(), priority, cost]
  );
  res.status(201).json({ id: result.insertId });
}));

router.patch('/:id', wrap(async (req, res) => {
  const [existing] = await pool.query('SELECT * FROM maintenance_requests WHERE id = ?', [req.params.id]);
  if (!existing.length) return res.status(404).json({ error: 'Maintenance request not found.' });
  const request = existing[0];
  const status = req.body.status !== undefined ? req.body.status : request.status;
  if (!['open', 'in_progress', 'resolved', 'cancelled'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  const resolution = req.body.resolution !== undefined ? req.body.resolution : request.resolution;
  const estimated_cost = req.body.estimated_cost !== undefined
    ? (req.body.estimated_cost === '' ? null : round2(Number(req.body.estimated_cost)))
    : request.estimated_cost;
  await pool.query(
    `UPDATE maintenance_requests SET status = ?, resolution = ?, estimated_cost = ?, resolved_at = ? WHERE id = ?`,
    [status, resolution, estimated_cost, ['resolved', 'cancelled'].includes(status) ? new Date() : null, req.params.id]
  );
  res.json({ ok: true });
}));

export default router;
