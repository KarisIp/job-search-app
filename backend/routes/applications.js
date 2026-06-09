const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all applications
router.get('/', (req, res) => {
  const apps = db.prepare('SELECT * FROM applications ORDER BY created_at DESC').all();
  res.json(apps);
});

// Create application
router.post('/', (req, res) => {
  const { job_id, title, company, location, url, salary, description, status, notes, applied_date } = req.body;
  if (!title || !company) {
    return res.status(400).json({ error: 'title and company are required' });
  }
  const stmt = db.prepare(`
    INSERT INTO applications (job_id, title, company, location, url, salary, description, status, notes, applied_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    job_id || null,
    title,
    company,
    location || null,
    url || null,
    salary || null,
    description || null,
    status || 'Applied',
    notes || null,
    applied_date || new Date().toISOString().split('T')[0]
  );
  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(app);
});

// Update application
router.put('/:id', (req, res) => {
  const { title, company, location, url, salary, description, status, notes, applied_date } = req.body;
  const existing = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.prepare(`
    UPDATE applications
    SET title=?, company=?, location=?, url=?, salary=?, description=?, status=?, notes=?, applied_date=?, updated_at=datetime('now')
    WHERE id=?
  `).run(
    title ?? existing.title,
    company ?? existing.company,
    location ?? existing.location,
    url ?? existing.url,
    salary ?? existing.salary,
    description ?? existing.description,
    status ?? existing.status,
    notes ?? existing.notes,
    applied_date ?? existing.applied_date,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// Delete application
router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM applications WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
