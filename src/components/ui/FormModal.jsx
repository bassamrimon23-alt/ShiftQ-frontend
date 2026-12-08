import { useState } from 'react';
import './ui.css';

export default function FormModal({ title, fields, submitLabel, onSubmit, onClose }) {
  const [values, setValues] = useState({});

  const handleChange = (name, value) => setValues((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(values);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="ui-modal-title">{title}</div>
        {fields.map((f) => (
          <label className="field" key={f.name}>
            <span>{f.label}</span>
            <input
              type={f.type || 'text'}
              required={f.required}
              placeholder={f.placeholder}
              value={values[f.name] || ''}
              onChange={(e) => handleChange(f.name, e.target.value)}
            />
          </label>
        ))}
        <div className="modal-actions">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary">{submitLabel}</button>
        </div>
      </form>
    </div>
  );
}
