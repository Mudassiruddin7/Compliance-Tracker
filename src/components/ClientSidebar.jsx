import { formatDate } from '../shared/date.js';

function ClientRow({ client, isSelected, onSelect }) {
  return (
    <button
      type="button"
      className={`client-row ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(client.id)}
    >
      <div className="client-row-heading">
        <span className="client-row-name">{client.companyName}</span>
        {client.overdueTaskCount > 0 ? (
          <span className="chip chip-overdue-subtle">{client.overdueTaskCount} overdue</span>
        ) : null}
      </div>

      <p className="client-row-meta">
        {client.country} / {client.entityType}
      </p>

      <div className="client-row-footer">
        <span>{client.openTaskCount} open</span>
        <span>{client.nextDueDate ? `Next ${formatDate(client.nextDueDate)}` : 'No open tasks'}</span>
      </div>
    </button>
  );
}

function ClientSkeleton() {
  return (
    <div className="client-row skeleton">
      <div className="skeleton-line skeleton-title" />
      <div className="skeleton-line" />
      <div className="skeleton-line skeleton-short" />
    </div>
  );
}

export default function ClientSidebar({
  clients,
  selectedClientId,
  onSelectClient,
  searchTerm,
  onSearchTermChange,
  isLoading,
  isSyncing,
}) {
  return (
    <aside className="sidebar surface">
      <div className="sidebar-header">
        <div>
          <p className="eyebrow">Ops Workspace</p>
          <h1 className="sidebar-title">Compliance Tracker</h1>
        </div>
        <p className="sidebar-copy">
          Keep deadlines visible, close work inline, and spot risk before it snowballs.
        </p>
      </div>

      <label className="field">
        <span className="field-label">Find client</span>
        <div className="input-with-indicator">
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchTermChange(event.target.value)}
            placeholder="Search by company name"
          />
          {isSyncing ? <span className="status-dot" aria-hidden="true" /> : null}
        </div>
      </label>

      <div className="sidebar-list">
        {isLoading
          ? Array.from({ length: 5 }).map((_, index) => <ClientSkeleton key={index} />)
          : null}

        {!isLoading && clients.length === 0 ? (
          <div className="empty-state compact">
            <p className="empty-title">No matching clients</p>
            <p className="empty-copy">Try a different name or clear the search field.</p>
          </div>
        ) : null}

        {!isLoading
          ? clients.map((client) => (
              <ClientRow
                key={client.id}
                client={client}
                isSelected={client.id === selectedClientId}
                onSelect={onSelectClient}
              />
            ))
          : null}
      </div>
    </aside>
  );
}
