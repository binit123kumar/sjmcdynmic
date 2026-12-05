import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';

// Image URL banane ke liye backend ka base (bina /api)
const FILE_BASE = (client.defaults.baseURL || '').replace(/\/api\/?$/, '');
const imgUrl = (p) => (!p ? '' : /^https?:/i.test(p) ? p : `${FILE_BASE}${p.startsWith('/') ? '' : '/'}${p}`);

const emptyForm = { title: '', category: '', description: '', displayOrder: 1, isActive: true };

export default function AlbumsPage() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await client.get('/galleryalbums');
      setAlbums(res.data.data || []);
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Failed to load albums.');
    } finally {
      setLoading(false);
    }
  }

  function onPickFiles(e) {
    setFiles(Array.from(e.target.files || []));
    setCoverIndex(0);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.title.trim()) return alert('Album title is required.');
    if (files.length === 0) return alert('Please select at least one photo.');

    const fd = new FormData();
    fd.append('Title', form.title.trim());
    fd.append('Category', form.category || '');
    fd.append('Description', form.description || '');
    fd.append('DisplayOrder', form.displayOrder);
    fd.append('IsActive', form.isActive);
    fd.append('CoverIndex', coverIndex);
    files.forEach((f) => fd.append('Photos', f));

    setSaving(true);
    try {
      await client.post('/galleryalbums', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setShowForm(false);
      setForm(emptyForm);
      setFiles([]);
      await load();
    } catch (err) {
      alert(err?.response?.data?.message || 'Could not save album.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(a) {
    if (!window.confirm(`Delete album "${a.title}" and all its photos?`)) return;
    try {
      await client.delete(`/galleryalbums/${a.id}`);
      await load();
    } catch (err) {
      alert(err?.response?.data?.message || 'Delete failed.');
    }
  }

  async function handleToggle(a) {
    try {
      await client.patch(`/galleryalbums/${a.id}/toggle-status`);
      await load();
    } catch (err) {
      alert(err?.response?.data?.message || 'Could not update status.');
    }
  }

  return (
    <>
      <div className="breadcrumb-row">
        <Link to="/admin">Dashboard</Link> / Gallery Albums
      </div>
      <div className="page-title-row">
        <h1>Gallery Albums</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Close' : '+ Add Album'}
        </button>
      </div>

      {showForm && (
        <div className="card-panel" style={{ padding: 20, marginBottom: 20 }}>
          <form onSubmit={handleSave}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Album Title *</label>
                <input className="form-control" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Category</label>
                <input className="form-control" value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={2} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Display Order</label>
                <input type="number" className="form-control" value={form.displayOrder}
                  onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <label>
                  <input type="checkbox" checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active
                </label>
              </div>
              <div className="col-12">
                <label className="form-label">Photos * (ek saath kai photos chuno)</label>
                <input type="file" className="form-control" multiple
                  accept="image/jpeg,image/png,image/webp,image/gif" onChange={onPickFiles} />
              </div>

              {files.length > 0 && (
                <div className="col-12">
                  <div style={{ marginBottom: 8 }}>Jis photo ko Cover banana hai uspar tick karo:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {files.map((f, i) => (
                      <label key={i} style={{ width: 110, textAlign: 'center', cursor: 'pointer' }}>
                        <img src={URL.createObjectURL(f)} alt=""
                          style={{ width: 110, height: 80, objectFit: 'cover', borderRadius: 8,
                            border: i === coverIndex ? '3px solid #e8590c' : '1px solid #ddd' }} />
                        <input type="radio" name="cover" checked={i === coverIndex}
                          onChange={() => setCoverIndex(i)} /> Cover
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginTop: 16 }}>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Uploading...' : 'Save Album'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card-panel" style={{ padding: 16 }}>
        {loading ? (
          <div className="empty-state">Loading...</div>
        ) : errorMsg ? (
          <div className="empty-state" style={{ color: 'var(--danger)' }}>{errorMsg}</div>
        ) : albums.length === 0 ? (
          <div className="empty-state">No albums yet. "+ Add Album" dabao.</div>
        ) : (
          <table className="table align-middle">
            <thead>
              <tr><th>Cover</th><th>Title</th><th>Photos</th><th>Order</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {albums.map((a) => (
                <tr key={a.id}>
                  <td><img src={imgUrl(a.coverImagePath)} alt=""
                    style={{ width: 80, height: 56, objectFit: 'cover', borderRadius: 6 }} /></td>
                  <td>{a.title}</td>
                  <td>{a.photoCount}</td>
                  <td>{a.displayOrder}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => handleToggle(a)}>
                      {a.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(a)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
