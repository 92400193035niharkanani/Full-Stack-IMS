import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Home', tag: 'Overview' },
  { to: '/dashboard', label: 'Dashboard', tag: 'Exp 7' },
  { to: '/sentiment', label: 'Sentiment + Speech', tag: 'Exp 6 & 9' },
  { to: '/image', label: 'Image Classifier', tag: 'Exp 8' },
  { to: '/history', label: 'Prediction History', tag: 'CRUD' },
];

export default function Sidebar({ open, onNavigate }) {
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label="Main navigation">
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
          >
            <span>{item.label}</span>
            <span className="nav-tag">{item.tag}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <p>Experiments 5–12</p>
        <small>Full-Stack Training Build</small>
      </div>
    </aside>
  );
}
