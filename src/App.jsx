import ClientSidebar from './components/ClientSidebar.jsx';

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
      </main>
    </div>
  );
}
