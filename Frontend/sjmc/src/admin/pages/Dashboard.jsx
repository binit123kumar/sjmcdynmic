import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { moduleList } from '../config/modules';

export default function Dashboard() {
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    loadCounts();
  }, []);

  async function loadCounts() {
    try {
      setErrorMsg('');
      const res = await client.get('/dashboard/counts');
      setCounts(res?.data?.data || {});
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Dashboard counts could not be loaded.'
      );
    } finally {
      setLoading(false);
    }
  }

  function countFor(key) {
    return counts[key] ?? 0;
  }

  return (
    <>
      <div className="page-title-row">
        <h1>Dashboard</h1>
      </div>

      {errorMsg && (
        <div className="alert alert-warning" role="alert">
          {errorMsg}
        </div>
      )}

      <div className="dash-grid">
        {moduleList.map((m) => (
          <div className="dash-card" key={m.key}>
            <div className="dash-card-top">
              <div
                className="dash-icon"
                style={{ background: m.color || '#334155' }}
              >
                <i className={`bi ${m.icon || 'bi-grid'}`} aria-hidden="true" />
              </div>
              <div className="dash-count">
                {loading ? '—' : countFor(m.key)}
              </div>
            </div>

            <h3>{m.label}</h3>

            <div className="dash-status">
              <span className="status-pill active">Active</span>
            </div>
          </div>
        ))}

        <div className="dash-card">
          <div className="dash-card-top">
            <div className="dash-icon" style={{ background: '#475569' }}>
              <i className="bi bi-gear" aria-hidden="true" />
            </div>
          </div>

          <h3>Settings</h3>

          <div className="dash-status">
            <span className="status-pill active">Manage</span>
            <Link
              to="/admin/settings"
              className="dash-add-btn"
              title="Open Settings"
              aria-label="Open Settings"
            >
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
