import { useState, useEffect } from 'react';
import axios from 'axios';
import JobModal from './JobModal';

const STATUSES = ['Applied', 'Interviewing', 'Offer', 'Rejected'];

export default function JobTracker({ showToast }) {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [editApp, setEditApp] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  async function fetchApps() {
    setLoading(true);
    try {
      const res = await axios.get('/api/applications');
      setApps(res.data);
    } catch {
      showToast('Failed to load applications', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchApps(); }, []);

  async function handleStatusChange(id, status) {
    try {
      const res = await axios.put(`/api/applications/${id}`, { status });
      setApps(prev => prev.map(a => a.id === id ? res.data : a));
    } catch {
      showToast('Failed to update status', 'error');
    }
  }

  async function handleDelete(id) {
    try {
      await axios.delete(`/api/applications/${id}`);
      setApps(prev => prev.filter(a => a.id !== id));
      showToast('Application removed');
    } catch {
      showToast('Failed to delete', 'error');
    } finally {
      setDeleteId(null);
    }
  }

  const filtered = apps.filter(a => {
    const matchesSearch = !search ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.company.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !filterStatus || a.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = apps.filter(a => a.status === s).length;
    return acc;
  }, {});

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">My Applications</div>
          <div className="page-subtitle">{apps.length} tracked application{apps.length !== 1 ? 's' : ''}</div>
        </div>
        <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
          + Add Application
        </button>
      </div>

      <div className="page-content">
        {/* Stats */}
        <div className="tracker-stats">
          {STATUSES.map(s => (
            <div key={s} className="card stat-card" style={{ cursor: 'pointer' }} onClick={() => setFilterStatus(f => f === s ? '' : s)}>
              <div className="stat-label">{s}</div>
              <div className={`stat-value ${s.toLowerCase()}`}>{counts[s] || 0}</div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="tracker-controls">
          <input
            className="form-input"
            placeholder="Search by title or company…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select className="form-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {(search || filterStatus) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setFilterStatus(''); }}>
              Clear filters
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /> Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">{apps.length === 0 ? '📋' : '🔎'}</div>
            <h3>{apps.length === 0 ? 'No applications yet' : 'No matches'}</h3>
            <p>{apps.length === 0 ? 'Track a job from the Search page, or add one manually.' : 'Try adjusting your filters.'}</p>
            {apps.length === 0 && (
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setAddOpen(true)}>
                + Add first application
              </button>
            )}
          </div>
        ) : (
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th>Notes</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(app => (
                  <tr key={app.id}>
                    <td>
                      <div className="td-title">{app.title}</div>
                      {app.url && (
                        <a href={app.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--primary)' }}>
                          View posting ↗
                        </a>
                      )}
                    </td>
                    <td className="td-company">{app.company}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{app.location || '—'}</td>
                    <td>
                      <select
                        className={`status-select ${app.status}`}
                        value={app.status}
                        onChange={e => handleStatusChange(app.id, e.target.value)}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13, whiteSpace: 'nowrap' }}>
                      {app.applied_date || '—'}
                    </td>
                    <td style={{ maxWidth: 200, fontSize: 13, color: 'var(--text-muted)' }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {app.notes || '—'}
                      </div>
                    </td>
                    <td>
                      <div className="td-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => setEditApp(app)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(app.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {addOpen && (
        <JobModal
          mode="add"
          onClose={() => setAddOpen(false)}
          onSaved={(newApp) => { setApps(prev => [newApp, ...prev]); setAddOpen(false); showToast('Application added!'); }}
          showToast={showToast}
        />
      )}

      {/* Edit Modal */}
      {editApp && (
        <JobModal
          mode="edit"
          initialData={editApp}
          onClose={() => setEditApp(null)}
          onSaved={(updated) => { setApps(prev => prev.map(a => a.id === updated.id ? updated : a)); setEditApp(null); showToast('Application updated!'); }}
          showToast={showToast}
        />
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Delete application?</div>
              <button className="close-btn" onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>This can't be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
