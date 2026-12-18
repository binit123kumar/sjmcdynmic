import { Link, useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import './studentLens.css';

const StudentLens = ({ limit }) => {
  const navigate = useNavigate();
  const isHomePreview = Number.isInteger(limit);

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
            <p className="text-muted">No Student Lens images available.</p>
          </div>
        </div>

        {isHomePreview && (
          <div className="view-gallery">
            <Link to="/StudentLens" className="gallery-button">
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
