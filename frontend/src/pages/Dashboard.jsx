import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import ChartPanel from '../components/ChartPanel';
import DataTable from '../components/DataTable';
import StatCard from '../components/StatCard';
import { extractErrorMessage, fetchStats } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function refreshStats() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchStats();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((data) => {
        if (!active) return;
        setStats(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, 'Unable to load dashboard statistics.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Model Performance Dashboard</h2>
          <p className="muted">Live metrics and prediction counts served by GET /api/stats</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={refreshStats}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh Stats'}
        </button>
      </div>

      {loading && <Alert type="loading" message="Loading dashboard metrics..." />}
      {error && <Alert type="error" message={error} onDismiss={() => setError('')} />}

      {stats && (
        <>
          <section className="stats-grid">
            <StatCard
              title="Total Predictions"
              value={stats.total_predictions}
              subtitle={`${stats.sentiment_count} sentiment · ${stats.image_count} image`}
              accent="blue"
            />
            <StatCard
              title="Model Accuracy"
              value={`${Math.round(stats.accuracy * 100)}%`}
              subtitle={`Precision ${Math.round(stats.precision * 100)}% · Recall ${Math.round(stats.recall * 100)}%`}
              accent="green"
            />
            <StatCard
              title="Avg Confidence"
              value={stats.avg_confidence}
              subtitle="Across stored predictions"
              accent="purple"
            />
            <StatCard
              title="Last Prediction"
              value={
                stats.last_run
                  ? new Date(stats.last_run).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'None yet'
              }
              subtitle={stats.database?.engine || 'mongodb'}
              accent="amber"
            />
          </section>

          <ChartPanel stats={stats} />

          <section className="card">
            <div className="card-header">
              <h3>Recent Predictions</h3>
              <span className="badge">Latest 5</span>
            </div>
            <DataTable
              items={stats.recent_predictions || []}
              emptyMessage="Run a sentiment or image prediction to populate recent logs."
            />
          </section>
        </>
      )}
    </div>
  );
}
