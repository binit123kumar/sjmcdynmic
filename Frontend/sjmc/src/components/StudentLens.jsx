
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import './studentLens.css';

// Student details mapped to existing photo filenames
const photoDetails = {
  '1.webp':  { name: 'Saurav kumar Yaduvendu', course: 'M.A JMC' },
  '2.webp':  { name: 'Saurav kumar Yaduvendu', course: 'M.A JMC' },
  '3.webp':  { name: 'Saurav kumar Yaduvendu', course: 'M.A JMC' },
  '4.webp':  { name: 'Saurav kumar Yaduvendu', course: 'M.A JMC' },
  '5.webp':  { name: 'Saurav kumar Yaduvendu', course: 'M.A JMC' },

  '6.webp':  { name: 'Hritik Raj', course: 'M.A JMC' },
  '7.webp':  { name: 'Hritik Raj', course: 'M.A JMC' },
  '8.webp':  { name: 'Hritik Raj', course: 'M.A JMC' },
  '9.webp':  { name: 'Hritik Raj', course: 'M.A JMC' },

  '11.webp': { name: 'Rajshree Routh', course: 'M.A JMC' },
  '12.webp': { name: 'Rajshree Routh', course: 'M.A JMC' },
  '13.webp': { name: 'Rajshree Routh', course: 'M.A JMC' },

  '14.webp': { name: 'Muskan Kumari Singh', course: 'M.A JMC' },
  '15.webp': { name: 'Muskan Kumari Singh', course: 'M.A JMC' },
  '16.webp': { name: 'Muskan Kumari Singh', course: 'M.A JMC' },

  '20.webp': { name: 'Durgesh Kumar', course: 'M.A JMC' },
  '21.webp': { name: 'Durgesh Kumar', course: 'M.A JMC' },
  '22.webp': { name: 'Durgesh Kumar', course: 'M.A JMC' },
  '23.webp': { name: 'Durgesh Kumar', course: 'M.A JMC' },

  '24.webp': { name: 'Amar Pathak', course: 'M.A JMC' },
  '25.webp': { name: 'Amar Pathak', course: 'M.A JMC' },

  '26.webp': { name: 'Shuhani Anand', course: 'M.A JMC' },
  '27.webp': { name: 'Shuhani Anand', course: 'M.A JMC' },

  '28.webp': {
    name: 'Isha Birlay',
    course: 'Assistant Professor SJMC, AKU Patna'
  },
  '29.webp': {
    name: 'Isha Birlay',
    course: 'Assistant Professor SJMC, AKU Patna'
  },

  '30.webp': { name: 'Riya Kumari', course: 'M.A JMC' },
  '31.webp': { name: 'Riya Kumari', course: 'M.A JMC' },

  '32.webp': { name: 'Himanshu Kumar', course: 'PGDFM' },
  '33.webp': { name: 'Himanshu Kumar', course: 'PGDFM' },

  '37.webp': {
    name: 'Dr.Sandeep Kumar Dubey',
    course: 'Faculty SJMC, AKU Patna'
  },
  '38.webp': {
    name: 'Dr.Sandeep Kumar Dubey',
    course: 'Faculty SJMC, AKU Patna'
  },
  '39.webp': {
    name: 'Dr.Sandeep Kumar Dubey',
    course: 'Faculty SJMC, AKU Patna'
  },
  '41.webp': {
    name: 'Dr.Sandeep Kumar Dubey',
    course: 'Faculty SJMC, AKU Patna'
  },
  '42.webp': {
    name: 'Dr.Sandeep Kumar Dubey',
    course: 'Faculty SJMC, AKU Patna'
  },
  '43.webp': {
    name: 'Dr.Sandeep Kumar Dubey',
    course: 'Faculty SJMC, AKU Patna'
  }
};

// Automatically load every WebP image from student_lens folder
const imageContext = require.context(
  '../asset/student_lens',
  false,
  /\.webp$/i
);

const photos = imageContext
  .keys()
  .sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  )
  .map((filePath) => {
    const fileName = filePath.split('/').pop();

    return {
      src: imageContext(filePath),
      ...(photoDetails[fileName] || {
        name: 'SJMC Student',
        course: 'SJMC'
      })
    };
  });

const StudentLens = ({ limit }) => {
  const navigate = useNavigate();
  const isHomePreview = Number.isInteger(limit);

  const visiblePhotos = isHomePreview
    ? photos.slice(0, limit)
    : photos;

  return (
    <>
      {!isHomePreview && <Header />}

      <div className="student-lens-section">

  {!isHomePreview && (
    <button
      className="student-back-button"
      onClick={() => navigate(-1)}
    >
      ← Back
    </button>
  )}

  <h2>Student Lens</h2>

        <p className="subtitle">
          <b>Every frame tells a story</b>
        </p>

        <div className="photo-scroll-container">
          <div className="photo-grid photo-grid-4">

            {visiblePhotos.map((photo, index) => (
              <div key={photo.src} className="photo-card">

                <a
                  href={photo.src}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={photo.src}
                    alt={photo.name}
                    className="photo-image"
                    loading="lazy"
                  />
                </a>

                <div className="photo-info">
                  <strong>{photo.name}</strong>
                  <span>{photo.course}</span>
                </div>

              </div>
            ))}

          </div>
        </div>

        {isHomePreview && (
          <div className="view-gallery">
            <Link
              to="/StudentLens"
              className="gallery-button"
            >
              View All
            </Link>
          </div>
        )}

      </div>

      {!isHomePreview && <Footer />}
    </>
  );
};

export default StudentLens;
