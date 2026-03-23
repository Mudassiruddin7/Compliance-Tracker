import { CATEGORY_OPTIONS, FILTER_STATUS_OPTIONS, TASK_SORT_OPTIONS } from '../shared/constants.js';

export default function TaskFilters({
  statusFilter,
  categoryFilter,
  taskSearch,
  taskSort,
  taskCount,
  onChangeFilter,
  onTaskSearchChange,
  onTaskSortChange,
  onClearFilters,
  isRefreshing,
}) {
  const filtersApplied = Boolean(statusFilter || categoryFilter || taskSearch);

  return (
    <div className="task-toolbar">
      <div className="task-toolbar-heading">
        <div>
          <h2>Task Board</h2>
          <p>
            {taskCount} visible task{taskCount === 1 ? '' : 's'}
          </p>
        </div>
        {isRefreshing ? <span className="inline-note">Refreshing...</span> : null}
      </div>

      <div className="task-toolbar-controls">
        <label className="field compact task-search-field">
          <span className="field-label">Search tasks</span>
          <input
            type="search"
            value={taskSearch}
            onChange={(event) => onTaskSearchChange(event.target.value)}
            placeholder="Search title or description"
          />
        </label>

        <label className="field compact">
          <span className="field-label">Status</span>
          <select
            value={statusFilter}
            onChange={(event) => onChangeFilter('status', event.target.value)}
          >
            <option value="">All statuses</option>
            {FILTER_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field compact">
          <span className="field-label">Category</span>
          <select
            value={categoryFilter}
            onChange={(event) => onChangeFilter('category', event.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field compact">
          <span className="field-label">Sort</span>
          <select value={taskSort} onChange={(event) => onTaskSortChange(event.target.value)}>
            {TASK_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="secondary-button"
          onClick={onClearFilters}
          disabled={!filtersApplied}
        >
          Clear view
        </button>
      </div>
    </div>
  );
}
