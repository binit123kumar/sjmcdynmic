
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Home from '../components/HomeButton';
import { buildApiUrl } from '../utils/api';

function getFileUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return buildApiUrl(path.startsWith('/') ? path : `/${path}`);
}

function DataTable({ title, headers, rows }) {
  if (!Array.isArray(rows) || rows.length === 0) return null;

  return (
    <div className="table-responsive mb-4">
      {title && <h5 className="mb-3">{title}</h5>}
      <table className="table table-bordered">
        {Array.isArray(headers) && headers.length > 0 && (
          <thead className="table-light">
            <tr>
              {headers.map((header, i) => <th key={i}>{header}</th>)}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {(Array.isArray(row) ? row : Object.values(row || {})).map((cell, j) => (
                <td key={j}>{String(cell ?? '')}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Page1() {
  const [course, setCourse] = useState(null);
  const [structure, setStructure] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    async function loadCourse() {
      try {
       const apiUrl = (process.env.REACT_APP_API_URL || 'http://localhost:5050/api').replace(/\/$/, '');
const response = await axios.get(`${apiUrl}/courses/1`);
        const data = response.data?.data;

        if (!data) throw new Error('M.A. JMC course record not found.');

        if (mounted) {
          setCourse(data);

          try {
            const parsed = data.syllabusStructureJson
              ? JSON.parse(data.syllabusStructureJson)
              : null;
            setStructure(parsed);
          } catch {
            setStructure(null);
            setError('Course structure data is not valid JSON. Please update it from Admin Panel.');
          }
        }
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || err.message || 'Unable to load course details.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadCourse();
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return <div className="container py-5 text-center">Loading course details...</div>;
  }

  if (!course) {
    return (
      <div className="container py-5">
        <Home />
        <p>{error || 'Course information is unavailable.'}</p>
      </div>
    );
  }

  const semesterList = Array.isArray(structure?.semesters)
    ? structure.semesters
    : [];

  const syllabi = [
    { title: 'M.A. Syllabus (2026–2027)', path: course.syllabus2026FilePath },
    { title: 'New Syllabus (2025–2026)', path: course.syllabus2025FilePath },
    { title: 'Old Syllabus (2023–2024)', path: course.syllabus2023FilePath }
  ];

  return (
    <>
      <Home />

      <div className="container py-4">
        <div
          className="col-md-11 mx-auto p-4 text-center"
          style={{
            backgroundColor: '#f0f0f0',
            boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
          }}
        >
          <h2 className="border-bottom border-dark pb-2">
            {course.name}
          </h2>

          <h4 className="mt-3">Course Details</h4>

          <div className="text-start">
            {course.description && <p>{course.description}</p>}
            {course.duration && <p><strong>Duration:</strong> {course.duration}</p>}
            {course.eligibility && <p><strong>Eligibility:</strong> {course.eligibility}</p>}
          </div>

          <div className="text-start mt-4">
            {structure?.courseStructure && (
              <DataTable
                title="Course Structure"
                headers={structure.courseStructure.headers || structure.courseStructure.columns}
                rows={structure.courseStructure.rows}
              />
            )}

            {semesterList.map((semester, index) => (
              <DataTable
                key={index}
                title={semester.title || semester.name || `Semester ${index + 1}`}
                headers={semester.headers || semester.columns}
                rows={semester.rows}
              />
            ))}
          </div>

          <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
            {syllabi.map((file, index) => {
              const url = getFileUrl(file.path);
              return url ? (
                <a
                  key={index}
                  className="btn btn-success"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {file.title}
                </a>
              ) : null;
            })}
          </div>

          {!structure && (
            <p className="text-muted mt-4">
              Course structure will appear here after it is updated through the Admin Panel.
            </p>
          )}

          {error && <p className="text-danger mt-3">{error}</p>}
        </div>
      </div>
    </>
  );
}

export default Page1;
