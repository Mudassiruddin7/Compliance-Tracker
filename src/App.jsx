import ClientSidebar from './components/ClientSidebar.jsx';
import AddTaskForm from './components/AddTaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStatsBar from './components/TaskStatsBar.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <ClientSidebar
        clients={[]}
        selectedClientId={null}
        onSelectClient={() => {}}
        searchTerm=""
        onSearchTermChange={() => {}}
        isLoading={false}
        isSyncing={false}
      />

      <main className="workspace">
        <section className="surface workspace-header">
          <div className="workspace-heading">
            <div>
              <p className="eyebrow">Client workspace</p>
              <h2>Select a client</h2>
            </div>
            <p className="workspace-copy">Task view will appear here once the data layer is wired.</p>
          </div>
        </section>

        <section className="workspace-grid">
          <section className="surface task-surface">
            <TaskFilters
              statusFilter=""
              categoryFilter=""
              taskSearch=""
              taskSort="due_date_asc"
              taskCount={0}
              onChangeFilter={() => {}}
              onTaskSearchChange={() => {}}
              onTaskSortChange={() => {}}
              onClearFilters={() => {}}
              isRefreshing={false}
            />

            <TaskStatsBar
              stats={{
                total: 0,
                pending: 0,
                overdue: 0,
                completed: 0,
              }}
            />

            <TaskList
              tasks={[]}
              isLoading={false}
              error={null}
              onStatusChange={() => {}}
              activeTaskId={null}
              clientName="the selected client"
            />
          </section>

          <AddTaskForm client={null} onSubmit={async () => {}} isSubmitting={false} />
        </section>
      </main>
    </div>
  );
}
