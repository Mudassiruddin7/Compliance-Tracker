import { useEffect, useMemo, useState } from 'react';

import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from '../shared/constants.js';
import { todayKey } from '../shared/date.js';

function createInitialValues() {
  return {
    title: '',
    category: '',
    dueDate: todayKey(),
    priority: 'medium',
    description: '',
  };
}

function validate(values) {
  const errors = {};

  if (!values.title.trim()) {
    errors.title = 'Title is required.';
  }

  if (!values.category) {
    errors.category = 'Choose a category.';
  }

  if (!values.dueDate) {
    errors.dueDate = 'Due date is required.';
  } else if (values.dueDate < todayKey()) {
    errors.dueDate = 'Due date cannot be in the past.';
  }

  if (!values.priority) {
    errors.priority = 'Choose a priority.';
  }

  if (values.description.trim().length > 400) {
    errors.description = 'Description must be 400 characters or fewer.';
  }

  return errors;
}

export default function AddTaskForm({ client, onSubmit, isSubmitting }) {
  const [values, setValues] = useState(createInitialValues);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const helperText = useMemo(() => {
    if (!client) {
      return 'Choose a client from the left rail to add a task.';
    }

    return `This task will be added to ${client.companyName}.`;
  }, [client]);

  useEffect(() => {
    setErrors({});
    setSubmitError('');
  }, [client?.id]);

  function updateField(field, value) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      await onSubmit({
        title: values.title.trim(),
        category: values.category,
        dueDate: values.dueDate,
        priority: values.priority,
        description: values.description.trim(),
      });

      setValues(createInitialValues());
      setErrors({});
    } catch (error) {
      if (error.details) {
        setErrors(error.details);
      }

      setSubmitError(error.message || 'Task could not be saved.');
    }
  }

  return (
    <section className="surface form-surface">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">New Task</p>
          <h2>Add task</h2>
        </div>
        <p className="panel-copy">{helperText}</p>
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field-label">Title</span>
          <input
            type="text"
            value={values.title}
            onChange={(event) => updateField('title', event.target.value)}
            placeholder="e.g. File GST Return - Q4"
            disabled={!client || isSubmitting}
          />
          {errors.title ? <span className="field-error">{errors.title}</span> : null}
        </label>

        <label className="field">
          <span className="field-label">Category</span>
          <select
            value={values.category}
            onChange={(event) => updateField('category', event.target.value)}
            disabled={!client || isSubmitting}
          >
            <option value="">Select category</option>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.category ? <span className="field-error">{errors.category}</span> : null}
        </label>

        <div className="form-grid">
          <label className="field">
            <span className="field-label">Due date</span>
            <input
              type="date"
              value={values.dueDate}
              min={todayKey()}
              onChange={(event) => updateField('dueDate', event.target.value)}
              disabled={!client || isSubmitting}
            />
            {errors.dueDate ? <span className="field-error">{errors.dueDate}</span> : null}
          </label>

          <label className="field">
            <span className="field-label">Priority</span>
            <select
              value={values.priority}
              onChange={(event) => updateField('priority', event.target.value)}
              disabled={!client || isSubmitting}
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.priority ? <span className="field-error">{errors.priority}</span> : null}
          </label>
        </div>

        <label className="field">
          <span className="field-label">Description</span>
          <textarea
            rows="5"
            value={values.description}
            onChange={(event) => updateField('description', event.target.value)}
            placeholder="Add context that helps the analyst finish the task faster."
            disabled={!client || isSubmitting}
          />
          <div className="field-footer">
            <span>{values.description.length}/400</span>
            {errors.description ? <span className="field-error">{errors.description}</span> : null}
          </div>
        </label>

        {submitError ? <p className="submit-error">{submitError}</p> : null}

        <button type="submit" className="primary-button" disabled={!client || isSubmitting}>
          {isSubmitting ? 'Saving task...' : 'Add task'}
        </button>
      </form>
    </section>
  );
}
