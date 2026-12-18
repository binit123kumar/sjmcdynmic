
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Home from '../components/HomeButton';
import { API_BASE } from '../utils/api';
import DatabaseImage from '../components/DatabaseImage';

const formatEventDate = (value) => {
  if (!value) return '';

  const datePart = String(value).split('T')[0];
  const parts = datePart.split('-');

  if (parts.length !== 3) return '';

  const [year, month, day] = parts.map(Number);

  if (!year || !month || !day) return '';

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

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
      .then((r) => {
        if (!r.ok) throw new Error('Unable to load album');
        return r.json();
      })
      .then((json) => {
        const data = json.data || {};
        const photos = (data.photos || []).filter((p) => p.isActive);

        setSelectedAlbum({
          ...album,
          ...data,
          photos,
        });
      })
      .catch(() => setError('Could not load album photos.'))
      .finally(() => setPhotosLoading(false));
  };

  const photos = selectedAlbum ? selectedAlbum.photos : [];

  const closeImage = () => setSelectedImageIndex(null);

  const previousImage = () =>
    setSelectedImageIndex((current) =>
      current === 0 ? photos.length - 1 : current - 1
    );

  const nextImage = () =>
    setSelectedImageIndex((current) =>
      current === photos.length - 1 ? 0 : current + 1
    );

  const eventDate = selectedAlbum
    ? formatEventDate(selectedAlbum.eventDate)
    : '';

  return (
    <div style={{ minHeight: '80vh', padding: '30px 15px' }}>
      <Home />

      <div className="container">
        {!selectedAlbum && (
          <div className="mb-3">
            <button
              className="btn btn-outline-secondary"
              onClick={() => navigate(-1)}
            >
              ← Back
            </button>
          </div>
        )}

        <h2
          className="text-center mb-2"
          style={{ color: '#54217d', fontWeight: 800 }}
        >
          {selectedAlbum ? selectedAlbum.title : 'SJMC Gallery'}
        </h2>

        {selectedAlbum && eventDate && (
          <p className="text-center text-muted mb-4">
            Event Date: {eventDate}
          </p>
        )}

        {loading && <p className="text-center">Loading gallery...</p>}

        {error && <p className="text-center text-danger">{error}</p>}

        {!loading && !error && !selectedAlbum && (
          <div className="row g-4">
            {albums.map((album) => {
              const date = formatEventDate(album.eventDate);

              return (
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
                    <DatabaseImage
                      imagePath={album.coverImagePath}
                      alt={album.title}
                      style={{
                        width: '100%',
                        height: '230px',
                        objectFit: 'cover',
                      }}
                    />

                    <div style={{ padding: '15px' }}>
                      <h5
                        style={{
                          color: '#54217d',
                          marginBottom: '6px',
                        }}
                      >
                        {album.title}
                      </h5>

                      {date && (
                        <div className="text-muted small mb-1">
                          <i className="fa fa-calendar me-1" />
                          Event Date: {date}
                        </div>
                      )}

                      <small className="text-muted">
                        {album.photoCount} Photos
                      </small>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && !error && !selectedAlbum && albums.length === 0 && (
          <p className="text-center text-muted">
            No gallery albums available.
          </p>
        )}

        {!error && selectedAlbum && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
              <button
                className="btn btn-outline-secondary"
                onClick={() => {
                  setSelectedAlbum(null);
                  setSelectedImageIndex(null);
                  setError('');
                }}
              >
                ← All Albums
              </button>

              <span className="text-muted">
                {photos.length} Photos
              </span>
            </div>

            {photosLoading && (
              <p className="text-center">Loading photos...</p>
            )}

            <div className="row g-3">
              {photos.map((item, index) => (
                <div className="col-6 col-md-4 col-lg-3" key={item.id}>
                  <DatabaseImage
                    imagePath={item.imagePath}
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
            background: 'rgba(0,0,0,0.96)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '90px 55px 65px',
          }}
        >
          {/* Album title and event date */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: '18px',
              left: '55px',
              right: '55px',
              textAlign: 'center',
              color: '#fff',
              padding: '0 35px',
            }}
          >
            <h5 style={{ margin: 0, fontWeight: 700 }}>
              {selectedAlbum.title}
            </h5>

            {eventDate && (
              <div style={{ fontSize: '13px', color: '#ddd', marginTop: '5px' }}>
                Event Date: {eventDate}
              </div>
            )}
          </div>

          <button
            onClick={closeImage}
            style={{
              position: 'absolute',
              top: '12px',
              right: '20px',
              color: '#fff',
              background: 'transparent',
              border: 0,
              fontSize: '36px',
              cursor: 'pointer',
              zIndex: 2,
            }}
          >
            ×
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              previousImage();
            }}
            style={viewerButtonStyle('left')}
          >
            ❮
          </button>

          <DatabaseImage
            imagePath={photos[selectedImageIndex].imagePath}
            alt={photos[selectedImageIndex].altText || selectedAlbum.title}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '90%',
              maxHeight: '100%',
              objectFit: 'contain',
            }}
          />

          <button
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
            style={viewerButtonStyle('right')}
          >
            ❯
          </button>

          <div
            style={{
              position: 'absolute',
              bottom: '15px',
              color: '#fff',
              fontSize: '14px',
            }}
          >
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
  zIndex: 2,
});

export default Gallery;
