import { useEffect, useState } from 'react';
import { AlertCircle, TicketPlus } from 'lucide-react';
import { SERVICE_CATEGORIES, YEAR_OPTIONS } from '../data/sampleQueue';

const MAX_DESCRIPTION_LENGTH = 250;

function validateTokenForm(values) {
  const errors = {};
  const studentName = values.studentName.trim();
  const studentId = values.studentId.trim();
  const department = values.department.trim();
  const description = values.description.trim();

  if (!studentName) {
    errors.studentName = 'Please enter your full name.';
  } else if (studentName.length < 2) {
    errors.studentName = 'Name must be at least 2 characters long.';
  }

  if (!studentId) {
    errors.studentId = 'Please enter your campus student ID.';
  } else if (!/^[A-Za-z0-9-]{3,20}$/.test(studentId)) {
    errors.studentId = 'Use 3–20 letters, numbers, or hyphens (e.g. CS2023014).';
  }

  if (!department) {
    errors.department = 'Please enter your academic department.';
  } else if (department.length < 2) {
    errors.department = 'Department must be at least 2 characters long.';
  }

  if (!YEAR_OPTIONS.includes(values.yearOfStudy)) {
    errors.yearOfStudy = 'Please select a valid year of study.';
  }

  if (!SERVICE_CATEGORIES.includes(values.serviceType)) {
    errors.serviceType = 'Please select a valid service category.';
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters.`;
  }

  return errors;
}

export default function TokenForm({
  onSubmitToken,
  initialService = SERVICE_CATEGORIES[0],
  savedProfile = null,
  onClearSavedProfile = null,
}) {
  const validInitialService = SERVICE_CATEGORIES.includes(initialService)
    ? initialService
    : SERVICE_CATEGORIES[0];

  const [formData, setFormData] = useState({
    studentName: savedProfile?.studentName || '',
    studentId: savedProfile?.studentId || '',
    department: savedProfile?.department || '',
    yearOfStudy: savedProfile?.yearOfStudy || YEAR_OPTIONS[0],
    serviceType: validInitialService,
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (SERVICE_CATEGORIES.includes(initialService)) {
      setFormData((prev) => ({ ...prev, serviceType: initialService }));
    }
  }, [initialService]);

  const handleClearSaved = () => {
    if (onClearSavedProfile) {
      onClearSavedProfile();
    }
    setFormData((prev) => ({
      ...prev,
      studentName: '',
      studentId: '',
      department: '',
      yearOfStudy: YEAR_OPTIONS[0],
    }));
    setErrors({});
    setTouched({});
  };

  const updateFieldError = (fieldName, nextFormData) => {
    const nextErrors = validateTokenForm(nextFormData);
    setErrors((prev) => {
      const updated = { ...prev };
      if (nextErrors[fieldName]) {
        updated[fieldName] = nextErrors[fieldName];
      } else {
        delete updated[fieldName];
      }
      return updated;
    });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);

    if (touched[name] || errors[name]) {
      updateFieldError(name, updated);
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    updateFieldError(name, formData);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateTokenForm(formData);
    const errorKeys = Object.keys(validationErrors);

    if (errorKeys.length > 0) {
      setErrors(validationErrors);
      setTouched({
        studentName: true,
        studentId: true,
        department: true,
        yearOfStudy: true,
        serviceType: true,
        description: true,
      });
      document.getElementById(errorKeys[0])?.focus();
      return;
    }

    setErrors({});
    if (onSubmitToken) {
      onSubmitToken(formData);
    }
  };

  const hasSavedPrefill = Boolean(
    savedProfile &&
      (savedProfile.studentName || savedProfile.studentId || savedProfile.department)
  );

  return (
    <form className="token-form card" onSubmit={handleSubmit} noValidate>
      {hasSavedPrefill && (
        <div className="saved-profile-bar">
          <span>Pre-filled from your last request.</span>
          <button
            type="button"
            className="link-btn"
            onClick={handleClearSaved}
          >
            Clear saved details
          </button>
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="studentName">
            Student Name <span className="required-mark">*</span>
          </label>
          <input
            id="studentName"
            name="studentName"
            type="text"
            autoComplete="name"
            value={formData.studentName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter your full name"
            aria-invalid={Boolean(errors.studentName)}
            aria-describedby={errors.studentName ? 'studentName-error' : undefined}
            required
          />
          {errors.studentName && (
            <p className="field-error" id="studentName-error" role="alert">
              <AlertCircle size={13} aria-hidden="true" />
              {errors.studentName}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="studentId">
            Student ID <span className="required-mark">*</span>
          </label>
          <input
            id="studentId"
            name="studentId"
            type="text"
            autoComplete="off"
            value={formData.studentId}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g. CS2023014"
            aria-invalid={Boolean(errors.studentId)}
            aria-describedby={errors.studentId ? 'studentId-error' : undefined}
            required
          />
          {errors.studentId && (
            <p className="field-error" id="studentId-error" role="alert">
              <AlertCircle size={13} aria-hidden="true" />
              {errors.studentId}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="department">
            Department <span className="required-mark">*</span>
          </label>
          <input
            id="department"
            name="department"
            type="text"
            value={formData.department}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g. Computer Science"
            aria-invalid={Boolean(errors.department)}
            aria-describedby={errors.department ? 'department-error' : undefined}
            required
          />
          {errors.department && (
            <p className="field-error" id="department-error" role="alert">
              <AlertCircle size={13} aria-hidden="true" />
              {errors.department}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="yearOfStudy">
            Year of Study <span className="required-mark">*</span>
          </label>
          <select
            id="yearOfStudy"
            name="yearOfStudy"
            value={formData.yearOfStudy}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(errors.yearOfStudy)}
            aria-describedby={errors.yearOfStudy ? 'yearOfStudy-error' : undefined}
            required
          >
            {YEAR_OPTIONS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          {errors.yearOfStudy && (
            <p className="field-error" id="yearOfStudy-error" role="alert">
              <AlertCircle size={13} aria-hidden="true" />
              {errors.yearOfStudy}
            </p>
          )}
        </div>

        <div className="form-group form-group--full">
          <label htmlFor="serviceType">
            Service Required <span className="required-mark">*</span>
          </label>
          <select
            id="serviceType"
            name="serviceType"
            value={formData.serviceType}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(errors.serviceType)}
            aria-describedby={errors.serviceType ? 'serviceType-error' : undefined}
            required
          >
            {SERVICE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.serviceType && (
            <p className="field-error" id="serviceType-error" role="alert">
              <AlertCircle size={13} aria-hidden="true" />
              {errors.serviceType}
            </p>
          )}
        </div>

        <div className="form-group form-group--full">
          <div className="label-row">
            <label htmlFor="description">Optional Description</label>
            <span className="char-count">
              {formData.description.length}/{MAX_DESCRIPTION_LENGTH}
            </span>
          </div>
          <textarea
            id="description"
            name="description"
            rows="3"
            maxLength={MAX_DESCRIPTION_LENGTH}
            value={formData.description}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Any helpful notes (e.g. number of pages, color/B&W, spiral binding)"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'description-error' : undefined}
          />
          {errors.description && (
            <p className="field-error" id="description-error" role="alert">
              <AlertCircle size={13} aria-hidden="true" />
              {errors.description}
            </p>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary btn-lg">
          <TicketPlus size={18} aria-hidden="true" />
          Request Token
        </button>
      </div>
    </form>
  );
}
