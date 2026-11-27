import { Link } from 'react-router-dom';
import Alert from '../components/Alert';

const MODULES = [
  {
    title: 'Sentiment Analysis + Web Speech',
    description:
      'Speak using the browser microphone or type text to run live VADER sentiment classification via Flask.',
    to: '/sentiment',
    badge: 'Experiments 6 & 9',
  },
  {
    title: 'Model Performance Dashboard',
    description:
      'Inspect live Chart.js accuracy trends, sentiment class counts from MongoDB, and confusion matrix metrics.',
    to: '/dashboard',
    badge: 'Experiment 7',
  },
  {
    title: 'Image Classification Upload',
    description:
      'Upload JPEG/PNG images with preview, Pillow server-side validation, and visual classification output.',
    to: '/image',
    badge: 'Experiment 8',
  },
  {
    title: 'MongoDB Prediction History',
    description:
      'Create, read, update, and delete saved prediction documents stored in MongoDB via Flask REST endpoints.',
    to: '/history',
    badge: 'Experiment 10 & CRUD',
  },
];

export default function Home({ health, healthError }) {
  return (
    <div className="page">
      <section className="hero card">
        <div>
          <span className="badge">Full-Stack Training Build</span>
          <h2>Browser → React → Flask REST API → MongoDB</h2>
          <p className="lead">
            End-to-end Intelligent Web Dashboard implementing Experiments 5–12:
            REST API design, MongoDB CRUD, sentiment AI, Chart.js analytics,
            Pillow image classification, Web Speech input, Docker, and cloud deployment config.
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/sentiment" className="btn btn-primary">
            Try Sentiment + Speech
          </Link>
          <Link to="/dashboard" className="btn btn-secondary">
            Open Dashboard
          </Link>
        </div>
      </section>

      {healthError && <Alert type="error" message={healthError} />}

      {health && (
        <section className="card">
          <div className="card-header">
            <h3>Backend Connectivity</h3>
            <span className="pill pill-positive">{health.status}</span>
          </div>
          <p>
            <strong>Message:</strong> {health.message} ·{' '}
            <strong>Storage Engine:</strong> {health.database?.engine} ({health.database?.db_name})
          </p>
        </section>
      )}

      <section className="cards-grid">
        {MODULES.map((mod) => (
          <article key={mod.to} className="card module-card">
            <span className="badge">{mod.badge}</span>
            <h3>{mod.title}</h3>
            <p>{mod.description}</p>
            <Link to={mod.to} className="module-link">
              Open module →
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}
