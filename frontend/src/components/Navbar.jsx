export default function Navbar({ health, menuOpen, onToggleMenu }) {
  const isOnline = health?.status === 'ok';
  const dbEngine = health?.database?.connected ? 'MongoDB Connected' : 'Local Store Mode';

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onToggleMenu}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          ☰
        </button>
        <div className="brand">
          <span className="brand-badge">AI</span>
          <div>
            <h1 className="brand-title">Intelligent Web Dashboard</h1>
            <p className="brand-subtitle">React + Flask + MongoDB</p>
          </div>
        </div>
      </div>

      <div className="navbar-right">
        <span className={`status-pill ${isOnline ? 'status-online' : 'status-offline'}`}>
          <span className="status-dot" />
          {isOnline ? 'API Online' : 'API Offline'}
        </span>
        {isOnline && <span className="status-pill status-db">{dbEngine}</span>}
      </div>
    </header>
  );
}
