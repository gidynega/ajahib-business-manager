
function MainLayout({ children }) {
  return (
    <div className="main-layout">
      <aside className="sidebar">
        <div className="brand">
          <h2>AJAHIB</h2>
          <span>Business Manager</span>
        </div>

        <nav className="sidebar-nav">
          <a href="#dashboard" className="nav-link active">
            <span>▦</span>
            Dashboard
          </a>
        </nav>

        <div className="sidebar-footer">
          <span>Ajahib Business</span>
          <small>Management System</small>
        </div>
      </aside>

      <div className="main-content">
        <header className="top-header">
          <div>
            <h3>Business Workspace</h3>
            <p>Manage your business operations</p>
          </div>

          <div className="header-right">
            <span className="online-status">
              ● System Ready
            </span>
          </div>
        </header>

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
