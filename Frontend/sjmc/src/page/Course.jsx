
import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Home from '../components/HomeButton';
import { buildApiUrl } from '../utils/api';

function getFileUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return buildApiUrl(path.startsWith('/') ? path : `/${path}`);
}

function formatCell(value) {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function CourseTable({ title, headers, rows, subtitle }) {
  if (!Array.isArray(rows) || rows.length === 0) return null;

  const tableHeaders =
    Array.isArray(headers) && headers.length
      ? headers
      : Array.isArray(rows[0])
        ? []
        : Object.keys(rows[0] || {});

  return (
    <section className="ma-block">
      {title && (
        <div className="ma-block-title">
          <span className="ma-title-mark" />
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
        </div>
      )}

      <div className="ma-table-scroll">
        <table className="ma-table">
          {tableHeaders.length > 0 && (
            <thead>
              <tr>
                {tableHeaders.map((header, index) => (
                  <th key={index}>{formatCell(header)}</th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row, rowIndex) => {
              const cells = Array.isArray(row)
                ? row
                : Object.values(row || {});

              return (
                <tr key={rowIndex}>
                  {cells.map((cell, cellIndex) => (
                    <td key={cellIndex}>{formatCell(cell)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SemesterCard({ semester, index }) {
  const title =
    semester.title || semester.name || `Semester ${index + 1}`;

  const rows = Array.isArray(semester.rows) ? semester.rows : [];
  const headers = semester.headers || semester.columns || [];

  return (
    <article className="ma-semester-card">
      <div className="ma-semester-heading">{title}</div>

      {semester.description && (
        <p className="ma-semester-description">
          {semester.description}
        </p>
      )}

      {rows.length > 0 ? (
        <div className="ma-table-scroll ma-semester-table-wrap">
          <table className="ma-table ma-semester-table">
            {Array.isArray(headers) && headers.length > 0 && (
              <thead>
                <tr>
                  {headers.map((header, headerIndex) => (
                    <th key={headerIndex}>
                      {formatCell(header)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}

            <tbody>
              {rows.map((row, rowIndex) => {
                const cells = Array.isArray(row)
                  ? row
                  : Object.values(row || {});

                return (
                  <tr key={rowIndex}>
                    {cells.map((cell, cellIndex) => (
                      <td key={cellIndex}>
                        {formatCell(cell)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="ma-card-empty">
          Semester details will appear here after they are
          added in Admin Panel.
        </div>
      )}
    </article>
  );
}

function DocumentCard({ document }) {
  const filePath =
    document.filePath || document.path || document.url;

  const fileUrl = getFileUrl(filePath);
  const title = document.title || document.name || 'Course Document';

  const description =
    document.description || document.year || '';

  const category = String(
    document.category || document.type || ''
  ).toLowerCase();

  const isImage =
    category.includes('image') ||
    String(document.mimeType || '').startsWith('image/');

  return (
    <article className="ma-document-card">
      <div className={`ma-document-icon ${isImage ? 'is-image' : ''}`}>
        {isImage && fileUrl ? (
          <img src={fileUrl} alt={title} />
        ) : (
          <span aria-hidden="true">
            {isImage ? '▧' : 'PDF'}
          </span>
        )}
      </div>

      <div className="ma-document-info">
        <h3>{title}</h3>

        {description && <p>{description}</p>}

        {document.category && (
          <span className="ma-document-category">
            {document.category}
          </span>
        )}
      </div>

      {fileUrl ? (
        <a
          className="ma-download-button"
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          download={!isImage}
        >
          {isImage ? 'View File' : 'Download'}
          <span aria-hidden="true"> ↗</span>
        </a>
      ) : (
        <span className="ma-file-pending">
          File not uploaded
        </span>
      )}
    </article>
  );
}

function Course() {
  const { id } = useParams();

  // /MA uses the default M.A. course ID.
  const courseId = id && id.trim() ? id.trim() : '1';

  const [course, setCourse] = useState(null);
  const [structure, setStructure] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  // Dynamic Course API
  useEffect(() => {
    const controller = new AbortController();
    const courseIdNumber = Number(courseId);

    setLoading(true);
    setCourse(null);
    setStructure(null);
    setError('');
    setNotFound(false);

    // Validate course ID before API request.
    if (
      !/^[1-9]\d*$/.test(courseId) ||
      !Number.isSafeInteger(courseIdNumber)
    ) {
      setNotFound(true);
      setLoading(false);

      return () => controller.abort();
    }

    async function loadCourse() {
      try {
        const apiUrl = (
          process.env.REACT_APP_API_URL ||
          'http://localhost:5050/api'
        ).replace(/\/$/, '');

        const response = await axios.get(
          `${apiUrl}/courses/${courseIdNumber}`,
          {
            signal: controller.signal
          }
        );

        const data =
          response.data?.data ??
          response.data?.course ??
          null;

        if (
          !data ||
          typeof data !== 'object' ||
          Array.isArray(data)
        ) {
          throw new Error(
            'Course information was not found in the API response.'
          );
        }

        if (controller.signal.aborted) return;

        setCourse(data);

        // Parse course-specific syllabus structure.
        if (data.syllabusStructureJson) {
          try {
            const parsedStructure =
              typeof data.syllabusStructureJson === 'string'
                ? JSON.parse(data.syllabusStructureJson)
                : data.syllabusStructureJson;

            setStructure(
              parsedStructure &&
              typeof parsedStructure === 'object'
                ? parsedStructure
                : null
            );
          } catch {
            setStructure(null);

            setError(
              'Course structure data is not valid JSON. Please update it from Admin Panel.'
            );
          }
        }
      } catch (err) {
        if (
          controller.signal.aborted ||
          err.code === 'ERR_CANCELED' ||
          axios.isCancel(err)
        ) {
          return;
        }

        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(
            err.response?.data?.message ||
            err.message ||
            'Unable to load course details. Please try again later.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCourse();

    return () => controller.abort();
  }, [courseId]);

  // Course-specific documents.
  const documents = useMemo(() => {
    if (!course) return [];

    const fixedDocuments = [
      {
        id: 'syllabus-2026',
        title: 'Syllabus (2026–2027)',
        description: 'Course syllabus for academic year 2026–27',
        category: 'Syllabus',
        year: '2026–2027',
        filePath: course.syllabus2026FilePath,
        mimeType: 'application/pdf'
      },
      {
        id: 'syllabus-2025',
        title: 'Syllabus (2025–2026)',
        description: 'Updated syllabus for 2025–26',
        category: 'Syllabus',
        year: '2025–2026',
        filePath: course.syllabus2025FilePath,
        mimeType: 'application/pdf'
      },
      {
        id: 'syllabus-2023',
        title: 'Previous Syllabus (2023–2024)',
        description: 'Previous syllabus for 2023–24',
        category: 'Syllabus',
        year: '2023–2024',
        filePath: course.syllabus2023FilePath,
        mimeType: 'application/pdf'
      }
    ];

    const dynamicDocuments = Array.isArray(course.documents)
      ? course.documents
      : [];

    const combined = [...fixedDocuments, ...dynamicDocuments];

    const seen = new Set();

    return combined.filter((document) => {
      const path =
        document.filePath ||
        document.path ||
        document.url;

      if (!path) return false;

      if (seen.has(path)) return false;

      seen.add(path);

      return true;
    });
  }, [course]);

  const semesters = Array.isArray(structure?.semesters)
    ? structure.semesters
    : [];

  const courseStructure = structure?.courseStructure;

  const courseName = String(
    course?.name || ''
  ).toLowerCase();

  const programmeLabel =
    course?.programmeType ||
    course?.level ||
    course?.category ||
    (
      courseName.includes('ph.d') ||
      courseName.includes('phd')
        ? 'Doctoral Programme'
        : courseName.includes('diploma')
          ? 'Diploma Programme'
          : courseName.includes('certificate')
            ? 'Certificate Programme'
            : courseName.includes('training')
              ? 'Training Programme'
              : 'Postgraduate Programme'
    );

  // Existing M.A. design preserved for all courses.
  const styles = `
    .ma-page-v2 {
      --ma-green: #075b40;
      --ma-green-dark: #064531;
      --ma-green-soft: #eaf5ef;
      --ma-ink: #172d25;
      --ma-muted: #687970;
      background: #f6f9f7;
      color: var(--ma-ink);
      min-height: 100vh;
      padding-bottom: 46px;
      font-family: Arial, Helvetica, sans-serif;
    }

    .ma-page-v2 * {
      box-sizing: border-box;
    }

    .ma-container {
      max-width: 1240px;
      width: calc(100% - 36px);
      margin: 0 auto;
    }

    .ma-hero-v2 {
      min-height: 190px;
      display: flex;
      align-items: center;
      background: linear-gradient(
        100deg,
        rgba(3, 65, 46, .98),
        rgba(5, 91, 64, .87)
      );
      color: #fff;
      overflow: hidden;
      position: relative;
      padding: 38px max(28px, calc((100% - 1180px) / 2));
    }

    .ma-hero-v2:after {
      content: 'SJMC';
      position: absolute;
      right: 5%;
      bottom: -52px;
      font-size: clamp(90px, 17vw, 210px);
      line-height: 1;
      font-weight: 800;
      color: rgba(255,255,255,.055);
      letter-spacing: 5px;
      pointer-events: none;
    }

    .ma-hero-content {
      position: relative;
      z-index: 1;
      max-width: 850px;
    }

    .ma-eyebrow {
      font-size: 12px;
      letter-spacing: 2px;
      text-transform: uppercase;
      font-weight: 700;
      color: #c7e8d7;
      margin-bottom: 12px;
    }

    .ma-hero-v2 h1 {
      font-size: clamp(27px, 4vw, 43px);
      line-height: 1.15;
      font-weight: 800;
      margin: 0 0 12px;
    }

    .ma-hero-v2 p {
      margin: 0;
      color: #e0f0e7;
      font-size: 15px;
    }

    .ma-overview {
      display: grid;
      grid-template-columns: minmax(230px, .85fr) minmax(0, 1.6fr);
      gap: 22px;
      margin: 26px auto;
      align-items: stretch;
    }

    .ma-course-photo {
      min-height: 230px;
      border-radius: 13px;
      overflow: hidden;
      background: linear-gradient(145deg, #dbece2, #b7d5c3);
      box-shadow: 0 5px 18px rgba(13, 68, 44, .10);
    }

    .ma-course-photo img {
      display: block;
      width: 100%;
      height: 100%;
      min-height: 230px;
      object-fit: cover;
    }

    .ma-photo-placeholder {
      min-height: 230px;
      display: grid;
      place-items: center;
      color: #276348;
      font-size: 48px;
      font-weight: 800;
    }

    .ma-overview-card {
      background: #fff;
      border: 1px solid #e0eae3;
      border-radius: 13px;
      box-shadow: 0 5px 18px rgba(13, 68, 44, .055);
      padding: 23px 25px;
    }

    .ma-overview-title {
      color: var(--ma-green);
      font-size: 20px;
      font-weight: 800;
      margin: 0 0 10px;
    }

    .ma-description {
      margin: 0;
      color: #43564b;
      font-size: 15px;
      line-height: 1.75;
    }

    .ma-details-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-top: 20px;
      padding-top: 17px;
      border-top: 1px solid #e5ede7;
    }

    .ma-detail {
      min-width: 0;
      padding: 3px 11px;
      border-left: 3px solid #d9ecdf;
    }

    .ma-detail:first-child {
      border-left: 0;
      padding-left: 0;
    }

    .ma-detail-label {
      display: block;
      color: #6b8073;
      font-size: 11px;
      letter-spacing: .8px;
      text-transform: uppercase;
      font-weight: 800;
      margin-bottom: 6px;
    }

    .ma-detail-value {
      color: #174d37;
      font-size: 14px;
      line-height: 1.45;
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    .ma-panel {
      background: #fff;
      border: 1px solid #e1ebe4;
      border-radius: 13px;
      padding: 22px;
      margin: 25px auto;
      box-shadow: 0 4px 15px rgba(17, 65, 43, .045);
    }

    .ma-panel-heading {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 19px;
    }

    .ma-panel-icon {
      width: 39px;
      height: 39px;
      border-radius: 10px;
      background: var(--ma-green-soft);
      color: var(--ma-green);
      display: grid;
      place-items: center;
      font-size: 20px;
      flex: 0 0 auto;
    }

    .ma-panel-heading h2 {
      color: var(--ma-green-dark);
      margin: 0;
      font-size: 22px;
      font-weight: 800;
    }

    .ma-panel-heading p {
      margin: 4px 0 0;
      color: var(--ma-muted);
      font-size: 13px;
    }

    .ma-structure-section {
      margin: 0 0 25px;
    }

    .ma-structure-section:last-child {
      margin-bottom: 0;
    }

    .ma-block-title {
      display: flex;
      gap: 10px;
      align-items: center;
      margin: 0 0 13px;
    }

    .ma-title-mark {
      width: 4px;
      height: 29px;
      background: #0b8056;
      border-radius: 5px;
    }

    .ma-block-title h2 {
      margin: 0;
      font-size: 18px;
      color: #174d37;
      font-weight: 800;
    }

    .ma-block-title p {
      color: #75847a;
      font-size: 12px;
      margin: 3px 0 0;
    }

    .ma-table-scroll {
      width: 100%;
      overflow-x: auto;
      border: 1px solid #e0e9e3;
      border-radius: 8px;
    }

    .ma-table {
      width: 100%;
      min-width: 560px;
      border-collapse: collapse;
      margin: 0;
      background: #fff;
    }

    .ma-table th {
      background: #075b40;
      color: #fff;
      text-align: left;
      font-size: 12px;
      font-weight: 800;
      padding: 12px 11px;
      border: 1px solid #26745a;
    }

    .ma-table td {
      color: #34483d;
      font-size: 12px;
      padding: 11px;
      border: 1px solid #e6ede8;
      line-height: 1.45;
      vertical-align: top;
    }

    .ma-table tbody tr:nth-child(even) {
      background: #f4f8f5;
    }

    .ma-table tbody tr:hover {
      background: #eaf5ee;
    }

    .ma-semester-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  width: 100%;
}
    .ma-semester-card {
      min-width: 0;
      background: #fff;
      border: 1px solid #dfe9e2;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 3px 12px rgba(15, 69, 44, .055);
    }

    .ma-semester-heading {
      background: #075b40;
      color: #fff;
      text-align: center;
      font-size: 16px;
      font-weight: 800;
      padding: 13px 10px;
    }

    .ma-semester-description {
      color: #718077;
      font-size: 12px;
      padding: 10px 12px 0;
      margin: 0;
    }

    .ma-semester-table-wrap {
      border: 0;
      border-radius: 0;
    }

    .ma-semester-table {
      min-width: 360px;
    }

    .ma-semester-table th {
      background: #eef5f0;
      color: #234a36;
      border-color: #dfe9e2;
      padding: 10px 8px;
    }

    .ma-semester-table td {
      padding: 10px 8px;
      font-size: 11px;
    }

    .ma-card-empty {
      padding: 16px;
      color: #75847a;
      font-size: 12px;
      text-align: center;
    }

    .ma-documents-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 15px;
    }

    .ma-document-card {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 11px;
      padding: 17px;
      border: 1px solid #e0e9e3;
      border-bottom: 3px solid #168558;
      border-radius: 10px;
      background: #fff;
      box-shadow: 0 3px 12px rgba(12, 65, 42, .05);
    }

    .ma-document-top {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }

    .ma-document-icon {
      width: 47px;
      height: 52px;
      border-radius: 8px;
      flex: 0 0 auto;
      display: grid;
      place-items: center;
      color: #fff;
      background: #e34d55;
      font-size: 13px;
      font-weight: 900;
      letter-spacing: .4px;
    }

    .ma-document-icon.is-image {
      background: #168558;
      overflow: hidden;
    }

    .ma-document-icon img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .ma-document-info {
      min-width: 0;
    }

    .ma-document-info h3 {
      color: #173d2d;
      font-size: 15px;
      font-weight: 800;
      line-height: 1.35;
      margin: 1px 0 5px;
      overflow-wrap: anywhere;
    }

    .ma-document-info p {
      color: #687a6f;
      font-size: 12px;
      margin: 0;
      line-height: 1.45;
    }

    .ma-document-category {
      display: inline-block;
      margin-top: 7px;
      color: #28704d;
      background: #edf6ef;
      border-radius: 20px;
      padding: 3px 8px;
      font-size: 10px;
      font-weight: 700;
    }

    .ma-download-button {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      gap: 7px;
      margin-top: auto;
      padding: 10px 13px;
      color: #fff !important;
      background: #08764f;
      text-decoration: none !important;
      border-radius: 7px;
      font-size: 12px;
      font-weight: 800;
      transition: background .18s ease, transform .18s ease;
    }

    .ma-download-button:hover {
      background: #064d36;
      transform: translateY(-1px);
    }

    .ma-file-pending {
      color: #819087;
      font-size: 11px;
      margin-top: auto;
    }

    .ma-empty-state {
      background: #f5faf6;
      border: 1px dashed #bfd5c5;
      border-radius: 9px;
      color: #6b7d71;
      padding: 24px;
      text-align: center;
      font-size: 13px;
    }

    .ma-error {
      max-width: 1180px;
      margin: 16px auto;
      color: #a52a2a;
      background: #fff0ef;
      border: 1px solid #f1ceca;
      padding: 12px 15px;
      border-radius: 8px;
      font-size: 13px;
    }

    .ma-loading {
      color: #075b40;
      padding: 90px 15px;
      text-align: center;
      font-weight: 700;
    }

    @media (max-width: 1050px) {
      .ma-semester-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

     .ma-semester-grid {
  grid-template-columns: 1fr;
  width: 100%;
}
    }

    @media (max-width: 700px) {
      .ma-container {
        width: calc(100% - 22px);
      }

      .ma-hero-v2 {
        min-height: 160px;
        padding: 28px 20px;
      }

      .ma-hero-v2 p {
        font-size: 13px;
      }

      .ma-overview {
        grid-template-columns: 1fr;
        gap: 13px;
        margin: 16px auto;
      }

      .ma-course-photo,
      .ma-course-photo img,
      .ma-photo-placeholder {
        min-height: 190px;
        max-height: 245px;
      }

      .ma-overview-card {
        padding: 18px;
      }

      .ma-details-row {
        grid-template-columns: 1fr;
        gap: 12px;
      }

      .ma-detail,
      .ma-detail:first-child {
        border-left: 3px solid #d9ecdf;
        padding: 2px 10px;
      }

      .ma-panel {
        padding: 16px 12px;
        margin: 16px auto;
      }

      .ma-panel-heading h2 {
        font-size: 19px;
      }

      .ma-semester-grid,
      .ma-documents-grid {
        grid-template-columns: 1fr;
      }

      .ma-semester-table {
        min-width: 480px;
      }

      .ma-table th,
      .ma-table td {
        white-space: normal;
      }
    }
  `;

  // Loading state
  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <Home />
        <div className="ma-loading">
          Loading course information...
        </div>
      </>
    );
  }

  // Course not found
  if (notFound) {
    return (
      <>
        <style>{styles}</style>
        <Home />
        <div className="ma-error" role="alert">
          The requested course was not found.
          Please check the course link.
        </div>
      </>
    );
  }

  // API error state
  if (!course) {
    return (
      <>
        <style>{styles}</style>
        <Home />
        <div className="ma-error">
          {error || 'Course information is unavailable.'}
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>

      <Home />

      <main className="ma-page-v2">

        {/* Course Header */}
        <header className="ma-hero-v2">
          <div className="ma-hero-content">
            <div className="ma-eyebrow">
              School of Journalism and Mass Communication
            </div>

            <h1>{course.name}</h1>

            <p>
              Academic Excellence · Media Empowerment · Better Tomorrow
            </p>
          </div>
        </header>

        <div className="ma-container">

          {/* Course Overview */}
          <section className="ma-overview">

            <div className="ma-course-photo">
              {course.imagePath ? (
                <img
                  src={getFileUrl(course.imagePath)}
                  alt={course.name}
                />
              ) : (
                <div
                  className="ma-photo-placeholder"
                  aria-label="Course image placeholder"
                >
                  SJMC
                </div>
              )}
            </div>

            <div className="ma-overview-card">
              <h2 className="ma-overview-title">
                Course Details
              </h2>

              <p className="ma-description">
                {course.description ||
                  'Course information will be updated by the School.'}
              </p>

              <div className="ma-details-row">

                <div className="ma-detail">
                  <span className="ma-detail-label">
                    Duration
                  </span>

                  <div className="ma-detail-value">
                    {course.duration || 'Not specified'}
                  </div>
                </div>

                <div className="ma-detail">
                  <span className="ma-detail-label">
                    Eligibility
                  </span>

                  <div className="ma-detail-value">
                    {course.eligibility || 'Not specified'}
                  </div>
                </div>

                <div className="ma-detail">
                  <span className="ma-detail-label">
                    Programme
                  </span>

                  <div className="ma-detail-value">
                    {programmeLabel}
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* Course Structure */}
          <section className="ma-panel">

            <div className="ma-panel-heading">
              <span className="ma-panel-icon" aria-hidden="true">
                ▤
              </span>

              <div>
                <h2>Course Structure</h2>

                <p>
                  Programme structure, credits and semester-wise curriculum
                </p>
              </div>
            </div>

            {courseStructure && (
              <div className="ma-structure-section">
                <CourseTable
                  title={courseStructure.title || 'Programme Structure'}
                  headers={
                    courseStructure.headers ||
                    courseStructure.columns
                  }
                  rows={courseStructure.rows}
                />
              </div>
            )}

            {semesters.length > 0 ? (
              <div className="ma-semester-grid">
                {semesters.map((semester, index) => (
                  <SemesterCard
                    key={
                      semester.id ||
                      semester.title ||
                      semester.name ||
                      index
                    }
                    semester={semester}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <div className="ma-empty-state">
                Semester details will appear here after they
                are updated through the Admin Panel.
              </div>
            )}

          </section>

          {/* Syllabus and Documents */}
          <section className="ma-panel">

            <div className="ma-panel-heading">
              <span className="ma-panel-icon" aria-hidden="true">
                ⇩
              </span>

              <div>
                <h2>Syllabus &amp; Documents</h2>

                <p>
                  Download the official syllabus and view
                  course-related documents
                </p>
              </div>
            </div>

            {documents.length > 0 ? (
              <div className="ma-documents-grid">
                {documents.map((document, index) => (
                  <DocumentCard
                    key={
                      document.id ||
                      document.filePath ||
                      document.path ||
                      index
                    }
                    document={document}
                  />
                ))}
              </div>
            ) : (
              <div className="ma-empty-state">
                Syllabus PDFs and other documents will appear
                here after they are uploaded through the Admin Panel.
              </div>
            )}

          </section>

          {error && (
            <div className="ma-error">
              {error}
            </div>
          )}

        </div>
      </main>
    </>
  );
}

export default Course;
