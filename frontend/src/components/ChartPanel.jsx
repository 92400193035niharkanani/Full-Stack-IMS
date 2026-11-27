import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler
);

export default function ChartPanel({ stats }) {
  const runLabels = stats?.run_labels || ['Run 1', 'Run 2', 'Run 3', 'Run 4'];
  const runs = stats?.runs || [0.72, 0.78, 0.84, 0.88];
  const labels = stats?.labels || ['positive', 'neutral', 'negative'];
  const counts = stats?.counts || [0, 0, 0];
  const confusion = stats?.confusion_matrix;

  const lineData = {
    labels: runLabels,
    datasets: [
      {
        label: 'Model Accuracy',
        data: runs,
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.14)',
        tension: 0.3,
        fill: true,
        pointRadius: 5,
      },
    ],
  };

  const barData = {
    labels: labels.map((item) => item.charAt(0).toUpperCase() + item.slice(1)),
    datasets: [
      {
        label: 'Saved Predictions',
        data: counts,
        backgroundColor: ['#16a34a', '#64748b', '#dc2626'],
        borderRadius: 6,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: 0.5,
        max: 1.0,
      },
    },
    plugins: {
      legend: { position: 'top' },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        ticks: { precision: 0 },
      },
    },
    plugins: {
      legend: { position: 'top' },
    },
  };

  return (
    <div className="charts-grid">
      <section className="card chart-card">
        <div className="card-header">
          <h3>Accuracy Progression</h3>
          <span className="badge">Line Chart</span>
        </div>
        <div className="chart-box">
          <Line data={lineData} options={lineOptions} />
        </div>
      </section>

      <section className="card chart-card">
        <div className="card-header">
          <h3>Sentiment Class Distribution</h3>
          <span className="badge">Live MongoDB Counts</span>
        </div>
        <div className="chart-box">
          <Bar data={barData} options={barOptions} />
        </div>
      </section>

      {confusion && (
        <section className="card chart-card chart-card-wide">
          <div className="card-header">
            <h3>Validation Confusion Matrix</h3>
            <span className="badge">Predicted vs Actual</span>
          </div>
          <div className="table-wrap">
            <table className="confusion-table">
              <thead>
                <tr>
                  <th>Actual \ Predicted</th>
                  {confusion.labels.map((label) => (
                    <th key={label}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {confusion.matrix.map((row, rowIdx) => (
                  <tr key={confusion.labels[rowIdx]}>
                    <th>{confusion.labels[rowIdx]}</th>
                    {row.map((cell, colIdx) => (
                      <td
                        key={`${rowIdx}-${colIdx}`}
                        className={rowIdx === colIdx ? 'cm-diag' : 'cm-off'}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
