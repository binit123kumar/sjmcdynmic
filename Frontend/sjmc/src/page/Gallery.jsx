import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Home from '../components/HomeButton';
import { API_BASE } from '../utils/api';


function Gallery() {
  const navigate = useNavigate();
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/galleryalbums?activeOnly=true`)
      .then((r) => {
        if (!r.ok) throw new Error('Unable to load gallery');
        return r.json();
      })
      .then((json) => setAlbums(json.data || []))
      .catch(() => setError('Gallery is temporarily unavailable.'))
      .finally(() => setLoading(false));
  }, []);

  const openAlbum = (album) => {
    setPhotosLoading(true);
    setSelectedAlbum({ ...album, photos: [] });
    fetch(`${API_BASE}/api/galleryalbums/${album.id}`)
      .then((r) => r.json())
      .then((json) => {
        const photos = ((json.data && json.data.photos) || []).filter((p) => p.isActive);
        setSelectedAlbum({ ...album, photos });
      })
      .catch(() => setError('Could not load album photos.'))
      .finally(() => setPhotosLoading(false));
  };

  const photos = selectedAlbum ? selectedAlbum.photos : [];

  const closeImage = () => setSelectedImageIndex(null);
  const previousImage = () =>
    setSelectedImageIndex((c) => (c === 0 ? photos.length - 1 : c - 1));
  const nextImage = () =>
    setSelectedImageIndex((c) => (c === photos.length - 1 ? 0 : c + 1));

  return (
    <div style={{ minHeight: '80vh', padding: '30px 15px' }}>
      <Home />

      <div className="container">
                {!selectedAlbum && (
          <div className="mb-3">
            <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
              ← Back
            </button>
          </div>
        )}
        <h2 className="text-center mb-4" style={{ color: '#54217d', fontWeight: 800 }}>
          {selectedAlbum ? selectedAlbum.title : 'SJMC Gallery'}
        </h2>

        {loading && <p className="text-center">Loading gallery...</p>}
        {error && <p className="text-center text-danger">{error}</p>}

        {!loading && !error && !selectedAlbum && (
          <div className="row g-4">
            {albums.map((album) => (
              <div className="col-12 col-sm-6 col-lg-4" key={album.id}>
                <div
                  onClick={() => openAlbum(album)}
                  style={{
                    cursor: 'pointer',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    background: '#fff',
                    boxShadow: '0 5px 20px rgba(0,0,0,0.12)',
                  }}
                >
                  <img
                    src={`${API_BASE}${album.coverImagePath}`}
                    alt={album.title}
                    style={{ width: '100%', height: '230px', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '15px' }}>
                    <h5 style={{ color: '#54217d', marginBottom: '5px' }}>{album.title}</h5>
                    <small className="text-muted">{album.photoCount} Photos</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && !selectedAlbum && albums.length === 0 && (
          <p className="text-center text-muted">No gallery albums available.</p>
        )}

        {!error && selectedAlbum && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <button className="btn btn-outline-secondary" onClick={() => setSelectedAlbum(null)}>
                ← All Albums
              </button>
              <span className="text-muted">{photos.length} Photos</span>
            </div>

            {photosLoading && <p className="text-center">Loading photos...</p>}

            <div className="row g-3">
              {photos.map((item, index) => (
                <div className="col-6 col-md-4 col-lg-3" key={item.id}>
                  <img
                    src={`${API_BASE}${item.imagePath}`}
                    alt={item.altText || selectedAlbum.title}
                    onClick={() => setSelectedImageIndex(index)}
                    style={{
                      width: '100%',
                      height: '220px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      boxShadow: '0 3px 12px rgba(0,0,0,0.12)',
                    }}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {selectedImageIndex !== null && photos[selectedImageIndex] && (
        <div
          onClick={closeImage}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: 'rgba(0,0,0,0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '55px',
          }}
        >
          <button
            onClick={closeImage}
            style={{
              position: 'absolute',
              top: '15px',
              right: '25px',
              color: '#fff',
              background: 'transparent',
              border: 0,
              fontSize: '36px',
              cursor: 'pointer',
            }}
          >
            ×
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); previousImage(); }}
            style={viewerButtonStyle('left')}
          >
            ❮
          </button>

          <img
            src={`${API_BASE}${photos[selectedImageIndex].imagePath}`}
            alt={selectedAlbum.title}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '90%', maxHeight: '85vh', objectFit: 'contain' }}
          />

          <button
            onClick={(e) => { e.stopPropagation(); nextImage(); }}
            style={viewerButtonStyle('right')}
          >
            ❯
          </button>

          <div style={{ position: 'absolute', bottom: '15px', color: '#fff' }}>
            {selectedImageIndex + 1} / {photos.length}
          </div>
        </div>
      )}
    </div>
  );
}

const viewerButtonStyle = (side) => ({
  position: 'absolute',
  [side]: '20px',
  top: '50%',
  transform: 'translateY(-50%)',
  color: '#fff',
  background: 'rgba(255,255,255,0.15)',
  border: 0,
  borderRadius: '50%',
  width: '48px',
  height: '48px',
  fontSize: '22px',
  cursor: 'pointer',
});

export default Gallery;