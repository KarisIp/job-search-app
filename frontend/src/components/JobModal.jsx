import { useState } from 'react';
import axios from 'axios';

const STATUSES = ['Applied', 'Interviewing', 'Offer', 'Rejected'];

export default function JobModal({ mode, initialData, onClose, onSaved, showToast }) {
  const isAdd = mode === 'add';
  const [form, setForm] = useState({
    title: initialData?.title || '',
    company: initialData?.company || '',
    location: initialData?.location || '',
    url: initialData?.url || '',
    salary: initialData?.salary || '',
    status: initialData?.status || 'Applied',
    notes: initialData?.notes || '',
    applied_date: initialData?.applied_date || new Date().toISOString().split('T')[0],
    description: initialData?.description || '',
    job_id: initialData?.job_id || '',
  });
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSave() {
    if (!form.title.trim() || !form.company.trim()) {
      showToast('Title and company are required', 'error');
      return;
    }
    setSaving(true);
    try {
      let res;
      if (isAdd || !initialData?.id) {
        res = await axios.post('/api/applications', form);
      } else {
        res = await axios.put(`/api/applications/${initialData.id}`, form);
      }
      if (onSaved) onSaved(res.data);
      else {
        showToast('Saved to tracker!');
        onClose();
      }
    } catch (e) {
      showToast(e.response?.data?.error || 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            {isAdd ? (initialData?.job_id ? '+ Track this job' : '+ Add application') : 'Edit application'}
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Job Title *</label>
              <input className="form-input" value={form.title} onChange={e => update('title', e.target.value)} placeholder="e.g. Software Engineer" />
            </div>
            <div className="form-group">
              <label className="form-label">Company *</label>
              <input className="form-input" value={form.company} onChange={e => update('company', e.target.value)} placeholder="e.g. Acme Corp" />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-input" value={form.location} onChange={e => update('location', e.target.value)} placeholder="e.g. New York, NY" />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Job URL</label>
              <input className="form-input" value={form.url} onChange={e => update('url', e.target.value)} placeholder="https://…" type="url" />
            </div>
            <div className="form-group">
              <label className="form-label">Salary</label>
              <input className="form-input" value={form.salary} onChange={e => update('salary', e.target.value)} placeholder="e.g. $100k–$130k" />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => update('status', e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Applied Date</label>
              <input className="form-input" type="date" value={form.applied_date} onChange={e => update('applied_date', e.target.value)} />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" value={form.notes} onChange={e => update('notes', e.target.value)} placeholder="Interview notes, contacts, follow-up dates…" />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : (isAdd ? 'Add to Tracker' : 'Save Changes')}
          </button>
        </div>
      </div>
    </div>
  );
}
