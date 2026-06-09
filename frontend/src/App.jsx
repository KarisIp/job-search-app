import { useState, useCallback } from 'react';
import JobSearch from './components/JobSearch';
import JobTracker from './components/JobTracker';

function Sidebar({ page, setPage }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span>🎯</span>
        <span>JobHunt</span>
      </div>
      <nav className="sidebar-nav">
        <button
          className={`nav-item ${page === 'search' ? 'active' : ''}`}
          onClick={() => setPage('search')}
        >
          <span className="nav-icon">🔍</span>
          <span>Job Search</span>
        </button>
        <button
          className={`nav-item ${page === 'tracker' ? 'active' : ''}`}
          onClick={() => setPage('tracker')}
        >
          <span className="nav-icon">📋</span>
          <span>My Applications</span>
        </button>
      </nav>
      <div className="sidebar-footer">JobHunt v1.0</div>
    </aside>
  );
}

export default function App() {
  const [page, setPage] = useState('search');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  return (
    <div className="layout">
      <Sidebar page={page} setPage={setPage} />
      <main className="main">
        {page === 'search' && <JobSearch showToast={showToast} />}
        {page === 'tracker' && <JobTracker showToast={showToast} />}
      </main>
      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
