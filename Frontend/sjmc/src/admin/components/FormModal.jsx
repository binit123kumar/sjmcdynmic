
import { useState } from 'react';
import DatabaseImage from '../../components/DatabaseImage';
import { buildApiUrl } from '../../utils/api';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const quillModules = {
  toolbar: [
    ['bold', 'italic', 'underline'],
    [{ align: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['clean'],
  ],
};

// Existing uploaded files for Course Management
const courseFilePathFields = {
  image: 'imagePath',
  syllabus2026File: 'syllabus2026FilePath',
  syllabus2025File: 'syllabus2025FilePath',
  syllabus2023File: 'syllabus2023FilePath',
};

function buildInitialState(fields, record) {
  const state = {};

  fields.forEach((field) => {
    if (field.type === 'file') return;

    if (record) {
      state[field.name] =
        record[field.name] ??
        (field.type === 'checkbox' ? false : '');

      if (field.type === 'date' && state[field.name]) {
        state[field.name] = String(state[field.name]).slice(0, 10);
      }
    } else {
      state[field.name] =
        field.default === 'today'
          ? new Date().toISOString().slice(0, 10)
          : field.default ??
            (field.type === 'checkbox' ? false : '');
    }
  });

  return state;
}

function getExistingFilePath(config, record, field) {
  if (!record) return null;

  let pathField = field.previewField;

  if (!pathField && config.key === 'courses') {
    pathField = courseFilePathFields[field.name];
  }

  if (!pathField && field.image) {
    pathField = config.imageField;
  }

  if (!pathField && field.type === 'file') {
    pathField = config.fileField;
  }

  return pathField ? record[pathField] : null;
}

function getFileUrl(path) {
  if (!path || typeof path !== 'string') return null;

  const value = path.trim();

  if (/^https?:\/\//i.test(value)) return value;

  if (/^[a-z][a-z\d+.-]*:/i.test(value)) return null;

  return buildApiUrl(value);
}

function formatFileSize(bytes) {
  if (!bytes) return '';

  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function FormModal({
  config,
  record,
  onClose,
  onSubmit,
  saving
}) {
  const isEdit = !!record;

  const [values, setValues] = useState(
    () => buildInitialState(config.fields, record)
  );

  const [files, setFiles] = useState({});
  const [error, setError] = useState('');

  function handleChange(field, value) {
    setValues((previous) => ({
      ...previous,
      [field]: value
    }));
  }

  function handleFile(field, file) {
    setFiles((previous) => ({
      ...previous,
      [field]: file || null
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    // Validate required fields
    for (const field of config.fields) {
      if (
        field.required &&
        field.type !== 'file' &&
        !String(values[field.name] ?? '').trim()
      ) {
        setError(`${field.label} is required.`);
        return;
      }

      if (
        field.type === 'file' &&
        field.requiredOnCreate &&
        !isEdit &&
        !files[field.name]
      ) {
        setError(`${field.label} is required.`);
        return;
      }
    }

    // Applications use JSON for status update
    if (config.key === 'applications' && isEdit) {
      onSubmit({
        status: values.status,
        adminRemarks: values.adminRemarks
      });
      return;
    }

    const formData = new FormData();

    config.fields.forEach((field) => {
      if (field.type === 'file') {
        if (files[field.name]) {
          formData.append(field.name, files[field.name]);
        }
      } else if (field.type === 'checkbox') {
        formData.append(
          field.name,
          values[field.name] ? 'true' : 'false'
        );
      } else {
        formData.append(
          field.name,
          values[field.name] ?? ''
        );
      }
    });

    onSubmit(formData);
  }

  const normalFields = config.fields.filter(
    (field) => !field.group
  );

  const groups = {};

  config.fields
    .filter((field) => field.group)
    .forEach((field) => {
      groups[field.group] = groups[field.group] || [];
      groups[field.group].push(field);
    });

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="modal-box"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${isEdit ? 'Edit' : 'Add'} ${config.label}`}
      >

        <div className="modal-header">
          <h3>
            {isEdit ? `Edit ${config.label}` : `Add ${config.label}`}
          </h3>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="modal-body">

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            {config.key === 'courses' && (
              <div className="form-group full">
                <div className="hint">
                  Manage all SJMC courses from this single module.
                  Course content, image and syllabus are maintained
                  separately for each course.
                </div>
              </div>
            )}

            <div className="form-grid">

              {normalFields.map((field) => (
                <FieldInput
                  key={field.name}
                  field={field}
                  value={values[field.name]}
                  onChange={(value) =>
                    handleChange(field.name, value)
                  }
                  onFile={(file) =>
                    handleFile(field.name, file)
                  }
                  selectedFile={files[field.name]}
                  currentFilePath={getExistingFilePath(
                    config,
                    record,
                    field
                  )}
                />
              ))}

              {Object.entries(groups).map(
                ([groupName, groupFields]) => (
                  <div
                    className="form-group full"
                    key={groupName}
                  >
                    <label>{groupName}</label>

                    <div className="checkbox-group">

                      {groupFields.map((field) => (
                        <label
                          className="checkbox-row"
                          key={field.name}
                        >
                          <input
                            type="checkbox"
                            checked={!!values[field.name]}
                            onChange={(event) =>
                              handleChange(
                                field.name,
                                event.target.checked
                              )
                            }
                          />

                          {field.label}
                        </label>
                      ))}

                    </div>
                  </div>
                )
              )}

            </div>
          </div>

          <div className="modal-footer">

            <button
              type="button"
              className="btn btn-light"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isEdit
                  ? 'Update'
                  : 'Save'}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

function FieldInput({
  field,
  value,
  onChange,
  onFile,
  selectedFile,
  currentFilePath
}) {
  const wrapClass = `form-group${field.full ? ' full' : ''}`;

  if (field.readonly) {
    return (
      <div className={wrapClass}>
        <label>{field.label}</label>

        <input
          type="text"
          value={value || ''}
          disabled
          className="readonly-field"
        />
      </div>
    );
  }

  if (field.type === 'checkbox') {
    return (
      <div className={wrapClass}>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(event) =>
              onChange(event.target.checked)
            }
          />

          {field.label}
        </label>
      </div>
    );
  }

  if (field.type === 'select') {
    return (
      <div className={wrapClass}>
        <label>
          {field.label}
          {field.required && (
            <span className="req"> *</span>
          )}
        </label>

        <select
          value={value ?? ''}
          onChange={(event) =>
            onChange(event.target.value)
          }
        >
          {field.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === 'file') {
    const existingUrl = getFileUrl(currentFilePath);

    return (
      <div className={wrapClass}>

        <label>
          {field.label}

          {field.requiredOnCreate && (
            <span className="req"> *</span>
          )}
        </label>

        {/* Existing image preview */}
        {field.image && currentFilePath && (
          <div className="mb-2">
            <DatabaseImage
              imagePath={currentFilePath}
              alt={`Current ${field.label}`}
              className="img-preview"
              style={{
                maxWidth: '220px',
                maxHeight: '140px',
                objectFit: 'contain',
                display: 'block'
              }}
            />

            <span className="hint">
              Current uploaded image
            </span>
          </div>
        )}

        {/* Existing syllabus/PDF preview */}
        {!field.image && existingUrl && (
          <div className="mb-2">
            <a
              href={existingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hint"
            >
              <i className="bi bi-file-earmark-pdf" />
              {' '}View currently uploaded file
            </a>
          </div>
        )}

        {/* Newly selected file */}
        {selectedFile && (
          <div className="hint mb-2">
            <i className="bi bi-check-circle" />
            {' '}Selected: {selectedFile.name}
            {' '}({formatFileSize(selectedFile.size)})
          </div>
        )}

        <input
          type="file"
          accept={field.accept}
          required={
            Boolean(field.requiredOnCreate) &&
            !isEditMode(currentFilePath, selectedFile)
          }
          onChange={(event) => {
            onFile(event.target.files?.[0] || null);
          }}
        />

        {field.hint && (
          <span className="hint">
            {field.hint}
          </span>
        )}

      </div>
    );
  }

  if (field.type === 'textarea') {
    return (
      <div className={wrapClass}>
        <label>
          {field.label}
          {field.required && (
            <span className="req"> *</span>
          )}
        </label>

        <textarea
          value={value ?? ''}
          required={field.required}
          onChange={(event) =>
            onChange(event.target.value)
          }
        />
      </div>
    );
  }

  if (field.type === 'richtext') {
    return (
      <div className={wrapClass}>
        <label>
          {field.label}
          {field.required && (
            <span className="req"> *</span>
          )}
        </label>

        <div style={{ background: '#fff' }}>
          <ReactQuill
            theme="snow"
            value={value ?? ''}
            onChange={onChange}
            modules={quillModules}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={wrapClass}>
      <label>
        {field.label}
        {field.required && (
          <span className="req"> *</span>
        )}
      </label>

      <input
        type={field.type || 'text'}
        value={value ?? ''}
        required={field.required}
        onChange={(event) =>
          onChange(event.target.value)
        }
      />
    </div>
  );
}

function isEditMode(currentFilePath, selectedFile) {
  return Boolean(currentFilePath || selectedFile);
}
