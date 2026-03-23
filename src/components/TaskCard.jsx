import { TASK_STATUS_OPTIONS } from '../shared/constants.js';
import { describeDueDate, formatDate } from '../shared/date.js';

function Badge({ variant, children }) {
  return <span className={`chip ${variant ? `chip-${variant}` : ''}`}>{children}</span>;
}

export default function TaskCard({ task, onStatusChange, isUpdating }) {
  return (
    <article
      className={`task-card ${task.isOverdue ? 'is-overdue' : ''} ${
        task.status === 'completed' ? 'is-completed' : ''
      }`}
    >
      <div className="task-card-top">
        <div>
          <div className="task-title-row">
            <h3>{task.title}</h3>
            {task.isOverdue ? <Badge variant="overdue">Overdue</Badge> : null}
          </div>
          <p className="task-due-line">
            <strong>{formatDate(task.dueDate)}</strong>
            <span>{describeDueDate(task.dueDate)}</span>
          </p>
        </div>

        <label className="field compact status-field">
          <span className="field-label">Status</span>
          <select
            value={task.status}
            onChange={(event) => onStatusChange(task.id, event.target.value)}
            disabled={isUpdating}
            aria-label={`Update status for ${task.title}`}
          >
            {TASK_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="task-meta">
        <Badge>{task.categoryLabel}</Badge>
        <Badge variant={`priority-${task.priority}`}>{task.priorityLabel}</Badge>
        <Badge variant={task.status === 'completed' ? 'completed' : 'neutral'}>
          {task.statusLabel}
        </Badge>
      </div>

      {task.description ? <p className="task-description">{task.description}</p> : null}
    </article>
  );
}
