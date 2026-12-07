import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';

const FILE_BASE = (client.defaults.baseURL || '').replace(/\/api\/?$/, '');
const imgUrl = (p) => (!p ? '' : /^https?:/i.test(p) ? p : `${FILE_BASE}${p.startsWith('/') ? '' : '/'}${p}`);

const emptyForm = {
  title: '',
  category: '',
  eventDate: '',
  description: '',
  displayOrder: 1,
  isActive: true,
};

function formatEventDate(value) {
  if (!value) return '—';
  const dateOnly = String(value).slice(0, 10);
  const [year, month, day] = dateOnly.split('-').map(Number);
  if (!year || !month || !day) return '—';
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function AlbumsPage() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [existing, setExisting] = useState([]);
  const [coverPhotoId, setCoverPhotoId] = useState(null);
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

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setFiles([]);
    setExisting([]);
    setCoverIndex(0);
    setCoverPhotoId(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function openEdit(a) {
    try {
      const res = await client.get(`/galleryalbums/${a.id}`);
      const d = res.data.data;
      setEditingId(d.id);
      setForm({
        title: d.title || '',
        category: d.category || '',
        eventDate: d.eventDate ? String(d.eventDate).slice(0, 10) : '',
        description: d.description || '',
        displayOrder: d.displayOrder ?? 1,
        isActive: d.isActive,
      });
      setExisting(d.photos || []);
      const cover = (d.photos || []).find((p) => p.imagePath === d.coverImagePath);
      setCoverPhotoId(cover ? cover.id : null);
      setFiles([]);
      setCoverIndex(0);
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      alert(err?.response?.data?.message || 'Could not load album.');
    }
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setFiles([]);
    setExisting([]);
    setCoverPhotoId(null);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.title.trim()) return alert('Album title is required.');
    if (!editingId && files.length === 0) return alert('Please select at least one photo.');

    const fd = new FormData();
    fd.append('Title', form.title.trim());
    fd.append('Category', form.category || '');
    fd.append('Description', form.description || '');
    fd.append('DisplayOrder', form.displayOrder);
    fd.append('IsActive', form.isActive);
    if (form.eventDate) fd.append('EventDate', form.eventDate);
    files.forEach((f) => fd.append('Photos', f));

    if (editingId) {
      if (coverPhotoId) fd.append('CoverPhotoId', coverPhotoId);
    } else {
      fd.append('CoverIndex', coverIndex);
    }

    setSaving(true);
    try {
      const headers = { 'Content-Type': 'multipart/form-data' };
      if (editingId) await client.put(`/galleryalbums/${editingId}`, fd, { headers });
      else await client.post('/galleryalbums', fd, { headers });
      closeForm();
      await load();
    } catch (err) {
      alert(err?.response?.data?.message || 'Could not save album.');
    } finally {
      setSaving(false);
    }
  }

  async function deletePhoto(photo) {
    if (!window.confirm('Is photo ko album se hatana hai?')) return;
    try {
      await client.delete(`/galleryalbums/${editingId}/photos/${photo.id}`);
      const res = await client.get(`/galleryalbums/${editingId}`);
      const d = res.data.data;
      setExisting(d.photos || []);
      const cover = (d.photos || []).find((p) => p.imagePath === d.coverImagePath);
      setCoverPhotoId(cover ? cover.id : null);
      await load();
    } catch (err) {
      alert(err?.response?.data?.message || 'Photo delete failed.');
    }
  }

  async function handleDelete(a) {
    if (!window.confirm(`Album "${a.title}" aur uski saari photos delete karni hain?`)) return;
    try {
      await client.delete(`/galleryalbums/${a.id}`);
      if (editingId === a.id) closeForm();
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
        <Link to="/admin">Dashboard</Link> / Gallery
      </div>
      <div className="page-title-row">
        <h1>Gallery</h1>
        <button className="btn btn-primary" onClick={() => (showForm ? closeForm() : openAdd())}>
          {showForm ? 'Close' : '+ Add Album'}
        </button>
      </div>

      {showForm && (
        <div className="card-panel" style={{ padding: 20, marginBottom: 20 }}>
          <h5 style={{ marginBottom: 16 }}>{editingId ? 'Edit Album' : 'New Album'}</h5>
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
              <div className="col-md-4">
                <label className="form-label">Event Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Display Order</label>
                <input type="number" className="form-control" value={form.displayOrder}
                  onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
              </div>
              <div className="col-md-4 d-flex align-items-end">
                <label>
                  <input type="checkbox" checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active
                </label>
              </div>
              <div className="col-12">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={2} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>

              {editingId && existing.length > 0 && (
                <div className="col-12">
                  <div style={{ marginBottom: 8 }}>
                    Album ki maujooda photos ({existing.length}). Cover chunne ke liye Cover par tick karo, hatane ke liye Remove dabao:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {existing.map((p) => (
                      <div key={p.id} style={{ width: 120, textAlign: 'center' }}>
                        <img src={imgUrl(p.imagePath)} alt=""
                          style={{ width: 120, height: 85, objectFit: 'cover', borderRadius: 8,
                            border: p.id === coverPhotoId ? '3px solid #e8590c' : '1px solid #ddd' }} />
                        <div>
                          <label style={{ cursor: 'pointer' }}>
                            <input type="radio" name="coverExisting" checked={p.id === coverPhotoId}
                              onChange={() => setCoverPhotoId(p.id)} /> Cover
                          </label>
                        </div>
                        <button type="button" className="btn btn-sm btn-outline-danger"
                          onClick={() => deletePhoto(p)}>Remove</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="col-12">
                <label className="form-label">
                  {editingId ? 'Nayi photos jodni hain (optional)' : 'Photos * (ek saath kai photos chuno)'}
                </label>
                <input type="file" className="form-control" multiple
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => { setFiles(Array.from(e.target.files || [])); setCoverIndex(0); }} />
              </div>

              {!editingId && files.length > 0 && (
                <div className="col-12">
                  <div style={{ marginBottom: 8 }}>Jis photo ko Cover banana hai uspar tick karo:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {files.map((f, i) => (
                      <label key={`${f.name}-${i}`} style={{ width: 110, textAlign: 'center', cursor: 'pointer' }}>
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
              {editingId && files.length > 0 && (
                <div className="col-12" style={{ color: '#666' }}>
                  {files.length} nayi photo(s) Save par album mein judengi.
                </div>
              )}
            </div>

            <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Album' : 'Save Album'}
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={closeForm}>Cancel</button>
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
              <tr><th>Cover</th><th>Title</th><th>Event Date</th><th>Photos</th><th>Order</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {albums.map((a) => (
                <tr key={a.id}>
                  <td><img src={imgUrl(a.coverImagePath)} alt=""
                    style={{ width: 80, height: 56, objectFit: 'cover', borderRadius: 6 }} /></td>
                  <td>{a.title}</td>
                  <td>{formatEventDate(a.eventDate)}</td>
                  <td>{a.photoCount}</td>
                  <td>{a.displayOrder}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => handleToggle(a)}>
                      {a.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(a)}>Edit</button>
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
