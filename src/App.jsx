export default function App() {
  return (
    <div className="app-shell">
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
      </aside>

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
