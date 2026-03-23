function StatCard({ label, value, variant }) {
  return (
    <div className={`task-stat-card ${variant ? `task-stat-card-${variant}` : ''}`}>
      <span className="task-stat-label">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function TaskStatsBar({ stats }) {
  return (
    <div className="task-stats-bar">
      <StatCard label="Total tasks" value={stats.total} />
      <StatCard label="Pending" value={stats.pending} />
      <StatCard label="Overdue" value={stats.overdue} variant="overdue" />
      <StatCard label="Completed" value={stats.completed} variant="completed" />
    </div>
  );
}
