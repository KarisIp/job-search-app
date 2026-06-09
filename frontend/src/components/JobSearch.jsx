import { useState, useRef } from 'react';
import axios from 'axios';
import JobModal from './JobModal';

const EMPLOYMENT_TYPES = [
  { value: '', label: 'Any type' },
  { value: 'FULLTIME', label: 'Full-time' },
  { value: 'PARTTIME', label: 'Part-time' },
  { value: 'CONTRACTOR', label: 'Contract' },
  { value: 'INTERN', label: 'Internship' },
];

export default function JobSearch({ showToast }) {
  // Resume state
  const [resumeData, setResumeData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  // Search state
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [remote, setRemote] = useState(false);
  const [employmentType, setEmploymentType] = useState('');
  const [page, setPage] = useState(1);

  // Results state
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Modal
  const [modalJob, setModalJob] = useState(null);

  async function handleResumeUpload(file) {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const res = await axios.post('/api/resume/parse', fd);
      const data = res.data;
      setResumeData(data);
      // Pre-fill search from resume
      if (data.suggestedQuery) setQuery(data.suggestedQuery);
      showToast('Resume parsed! Search fields pre-filled.');
    } catch (e) {
      showToast(e.response?.data?.error || 'Failed to parse resume', 'error');
    } finally {
      setUploading(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleResumeUpload(file);
  }

  async function handleSearch(pg = 1) {
    if (!query.trim()) { showToast('Enter a job title or keywords', 'error'); return; }
    setLoading(true);
    setSearched(true);
    setPage(pg);
    try {
      const res = await axios.get('/api/search', {
        params: { query: query.trim(), location: location.trim(), remote: remote ? 'true' : undefined, employment_type: employmentType || undefined, page: pg },
      });
      setJobs(res.data.jobs || []);
    } catch (e) {
      showToast(e.response?.data?.error || 'Search failed', 'error');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleSearch(1);
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Job Search</div>
          <div className="page-subtitle">Upload your resume for smart matching, or search manually</div>
        </div>
      </div>

      <div className="page-content">
        {/* Resume Panel */}
        <div
          className={`resume-panel ${resumeData ? 'has-resume' : ''} ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          {!resumeData ? (
            <div className="resume-upload-area">
              {uploading ? (
                <><div className="spinner" /><span>Parsing resume…</span></>
              ) : (
                <>
                  <div className="resume-icon">📄</div>
                  <div className="resume-upload-title">Upload your resume</div>
                  <div className="resume-upload-sub">Drag & drop or click to browse — PDF or DOCX</div>
                  <button className="btn btn-primary btn-sm" onClick={() => fileRef.current.click()}>
                    Choose file
                  </button>
                  <input ref={fileRef} type="file" accept=".pdf,.docx,.doc,.txt" hidden onChange={e => handleResumeUpload(e.target.files[0])} />
                </>
              )}
            </div>
          ) : (
            <div className="resume-result">
              <div className="resume-result-header">
                <div>
                  {resumeData.name && <div className="resume-result-name">👤 {resumeData.name}</div>}
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                    ✅ Resume parsed — search fields pre-filled
                  </div>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => { setResumeData(null); setQuery(''); }}>
                  Clear
                </button>
              </div>
              {resumeData.skills?.length > 0 && (
                <div>
                  <div className="form-label" style={{ marginBottom: 6 }}>Detected skills</div>
                  <div className="skill-tags">
                    {resumeData.skills.slice(0, 20).map(s => (
                      <span key={s} className="skill-tag">{s}</span>
                    ))}
                    {resumeData.skills.length > 20 && (
                      <span className="skill-tag">+{resumeData.skills.length - 20} more</span>
                    )}
                  </div>
                </div>
              )}
              {resumeData.suggestedTitles?.length > 0 && (
                <div>
                  <div className="form-label" style={{ marginBottom: 6 }}>Suggested searches</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {resumeData.suggestedTitles.map(t => (
                      <button key={t} className="btn btn-secondary btn-sm" onClick={() => setQuery(t)}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Search bar */}
        <div className="search-bar-row">
          <input
            className="form-input"
            placeholder="Job title, skills, or keywords (e.g. Software Engineer, React)"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="btn btn-primary" onClick={() => handleSearch(1)} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : '🔍'} Search
          </button>
        </div>

        {/* Filters */}
        <div className="filters-row">
          <input
            className="form-input"
            placeholder="Location (e.g. New York, London)"
            value={location}
            onChange={e => setLocation(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{ maxWidth: 240 }}
          />
          <select className="form-select" value={employmentType} onChange={e => setEmploymentType(e.target.value)} style={{ maxWidth: 160 }}>
            {EMPLOYMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            <input type="checkbox" checked={remote} onChange={e => setRemote(e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--primary)' }} />
            Remote only
          </label>
        </div>

        {/* Results */}
        {loading && (
          <div className="loading-wrap"><div className="spinner" /> Searching jobs…</div>
        )}

        {!loading && searched && jobs.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🔎</div>
            <h3>No results found</h3>
            <p>Try different keywords or broaden your filters</p>
          </div>
        )}

        {!loading && !searched && (
          <div className="empty-state">
            <div className="empty-state-icon">✨</div>
            <h3>Search for your next opportunity</h3>
            <p>Upload your resume for smart suggestions, or type keywords above</p>
          </div>
        )}

        {!loading && jobs.length > 0 && (
          <>
            <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 14 }}>
              Showing {jobs.length} results
            </div>
            <div className="results-grid">
              {jobs.map(job => (
                <JobCard key={job.job_id} job={job} onTrack={() => setModalJob(job)} />
              ))}
            </div>
            <div className="pagination">
              <button className="btn btn-secondary btn-sm" onClick={() => handleSearch(page - 1)} disabled={page <= 1}>
                ← Prev
              </button>
              <span className="page-info">Page {page}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => handleSearch(page + 1)}>
                Next →
              </button>
            </div>
          </>
        )}
      </div>

      {modalJob && (
        <JobModal
          initialData={modalJob}
          onClose={() => setModalJob(null)}
          showToast={showToast}
          mode="add"
        />
      )}
    </>
  );
}

function JobCard({ job, onTrack }) {
  const [expanded, setExpanded] = useState(false);
  const posted = job.posted ? new Date(job.posted).toLocaleDateString() : null;

  return (
    <div className="card job-card" onClick={() => setExpanded(e => !e)}>
      <div className="job-card-header">
        <div className="job-logo">
          {job.logo ? <img src={job.logo} alt={job.company} onError={e => { e.target.style.display='none'; }} /> : '🏢'}
        </div>
        <div className="job-card-info">
          <div className="job-title">{job.title}</div>
          <div className="job-company">{job.company}</div>
        </div>
        <div style={{ display:'flex', gap:8, flexShrink:0 }}>
          {job.salary && (
            <span style={{ fontSize:13, fontWeight:600, color:'var(--status-offer)', background:'var(--status-offer-bg)', padding:'3px 10px', borderRadius:999 }}>
              {job.salary}
            </span>
          )}
        </div>
      </div>

      <div className="job-meta">
        {job.location && <span className="job-meta-item">📍 {job.location}</span>}
        {job.is_remote && <span className="job-meta-item" style={{ color:'#059669' }}>🏠 Remote</span>}
        {job.employment_type && <span className="job-meta-item">💼 {job.employment_type}</span>}
        {posted && <span className="job-meta-item">📅 {posted}</span>}
        {job.source && <span className="job-meta-item">🌐 {job.source}</span>}
      </div>

      {expanded && job.description && (
        <div className="job-desc" style={{ marginBottom: 10 }}>{job.description}</div>
      )}

      <div className="job-card-footer" onClick={e => e.stopPropagation()}>
        <div className="job-tags">
          {job.is_remote && <span className="job-tag remote">Remote</span>}
          {job.employment_type && <span className="job-tag">{job.employment_type}</span>}
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {job.url && (
            <a href={job.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" onClick={e => e.stopPropagation()}>
              Apply ↗
            </a>
          )}
          <button className="btn btn-primary btn-sm" onClick={onTrack}>
            + Track
          </button>
        </div>
      </div>
    </div>
  );
}
