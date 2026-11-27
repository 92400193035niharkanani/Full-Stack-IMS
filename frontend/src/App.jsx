import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Home from './pages/Home';
import ImageClassifier from './pages/ImageClassifier';
import Sentiment from './pages/Sentiment';
import { fetchHealth } from './services/api';
import './App.css';

export default function App() {
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetchHealth()
      .then((data) => {
        setHealth(data);
        setHealthError('');
      })
      .catch(() => {
        setHealth(null);
        setHealthError(
          'Flask backend is unavailable at http://127.0.0.1:5000/api. Start the backend server to enable live predictions.'
        );
      });
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar
          health={health}
          menuOpen={menuOpen}
          onToggleMenu={() => setMenuOpen((prev) => !prev)}
        />
        <div className="app-body">
          <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
          <main className="main-content">
            <Routes>
              <Route
                path="/"
                element={<Home health={health} healthError={healthError} />}
              />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/sentiment" element={<Sentiment />} />
              <Route path="/image" element={<ImageClassifier />} />
              <Route path="/history" element={<History />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
