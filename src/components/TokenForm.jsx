import React, { useState } from "react";
import { serviceCategories as exportedCategories } from "../data/sampleQueue";

const SERVICE_CATEGORIES =
  Array.isArray(exportedCategories) && exportedCategories.length > 0
    ? exportedCategories
    : [
        "Photocopy",
        "Printing",
        "Binding",
        "Stationery Purchase",
        "Other",
      ];

const INITIAL_VALUES = {
  studentName: "",
  studentId: "",
  department: "",
  yearOfStudy: "1st Year",
  serviceType: SERVICE_CATEGORIES[0],
  description: "",
};

export default function TokenForm({ onSubmit, submitting = false }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function validate(data) {
    const nextErrors = {};
    if (!data.studentName.trim()) {
      nextErrors.studentName = "Student name is required.";
    }
    if (!data.studentId.trim()) {
      nextErrors.studentId = "Student ID / Roll number is required.";
    }
    if (!data.department.trim()) {
      nextErrors.department = "Department is required.";
    }
    if (!data.yearOfStudy.trim()) {
      nextErrors.yearOfStudy = "Year of study is required.";
    }
    if (!data.serviceType.trim()) {
      nextErrors.serviceType = "Please select a service type.";
    }
    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    await onSubmit({
      studentName: values.studentName.trim(),
      studentId: values.studentId.trim().toUpperCase(),
      department: values.department.trim(),
      yearOfStudy: values.yearOfStudy.trim(),
      serviceType: values.serviceType.trim(),
      description: values.description.trim(),
    });

    setValues(INITIAL_VALUES);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="token-form">
      <div className="form-field">
        <label htmlFor="studentName">Student Name *</label>
        <input
          id="studentName"
          name="studentName"
          type="text"
          value={values.studentName}
          onChange={handleChange}
          placeholder="e.g., Soumya"
        />
        {errors.studentName && <p className="field-error">{errors.studentName}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="studentId">Student ID *</label>
        <input
          id="studentId"
          name="studentId"
          type="text"
          value={values.studentId}
          onChange={handleChange}
          placeholder="e.g., 25071A0581"
        />
        {errors.studentId && <p className="field-error">{errors.studentId}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="department">Department *</label>
        <input
          id="department"
          name="department"
          type="text"
          value={values.department}
          onChange={handleChange}
          placeholder="e.g., Computer Science & Engineering"
        />
        {errors.department && <p className="field-error">{errors.department}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="yearOfStudy">Year of Study *</label>
        <select
          id="yearOfStudy"
          name="yearOfStudy"
          value={values.yearOfStudy}
          onChange={handleChange}
        >
          <option value="1st Year">1st Year</option>
          <option value="2nd Year">2nd Year</option>
          <option value="3rd Year">3rd Year</option>
          <option value="4th Year">4th Year</option>
        </select>
        {errors.yearOfStudy && <p className="field-error">{errors.yearOfStudy}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="serviceType">Service Required *</label>
        <select
          id="serviceType"
          name="serviceType"
          value={values.serviceType}
          onChange={handleChange}
        >
          {SERVICE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {errors.serviceType && <p className="field-error">{errors.serviceType}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="description">Description (Optional)</label>
        <textarea
          id="description"
          name="description"
          rows="3"
          value={values.description}
          onChange={handleChange}
          placeholder="e.g., 2 ruled notebooks or 10-page double-sided print"
        />
      </div>

      <button type="submit" disabled={submitting}>
        {submitting ? "Generating Token..." : "Generate Token"}
      </button>
    </form>
  );
}
