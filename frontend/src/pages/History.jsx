import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import DataTable from '../components/DataTable';
import {
  createPrediction,
  deletePrediction,
  extractErrorMessage,
  fetchPredictions,
  updatePrediction,
} from '../services/api';

export default function History() {
  const [items, setItems] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [newText, setNewText] = useState('');
  const [newLabel, setNewLabel] = useState('positive');
  const [newScore, setNewScore] = useState('0.90');

  async function loadPredictions(activeType = filterType) {
    setLoading(true);
    setError('');
    try {
      const data = await fetchPredictions(activeType);
      setItems(data.items || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch prediction history.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchPredictions(filterType)
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, 'Failed to fetch prediction history.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filterType]);

  async function handleCreate(event) {
    event.preventDefault();
    if (!newText.trim()) {
      setError('Enter text to create a prediction record.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await createPrediction({
        text: newText.trim(),
        label: newLabel,
        score: Number(newScore) || 0.9,
        type: 'sentiment',
      });
      setNewText('');
      setSuccess('Prediction record saved.');
      await loadPredictions(filterType);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not create prediction.'));
    }
  }

  async function handleUpdate(id, payload) {
    setError('');
    setSuccess('');
    try {
      await updatePrediction(id, payload);
      setSuccess('Prediction updated.');
      await loadPredictions(filterType);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not update prediction.'));
    }
  }

  async function handleDelete(id) {
    setError('');
    setSuccess('');
    try {
      await deletePrediction(id);
      setSuccess('Prediction deleted.');
      await loadPredictions(filterType);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not delete prediction.'));
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Prediction History (MongoDB CRUD)</h2>
          <p className="muted">
            Create, Read, Update, and Delete documents via /api/predictions
          </p>
        </div>
        <div className="filter-group">
          {['', 'sentiment', 'image'].map((typeVal) => (
            <button
              key={typeVal || 'all'}
              type="button"
              className={`btn btn-sm ${
                filterType === typeVal ? 'btn-primary' : 'btn-ghost'
              }`}
              onClick={() => setFilterType(typeVal)}
            >
              {typeVal ? typeVal.toUpperCase() : 'ALL'}
            </button>
          ))}
        </div>
      </div>

      {error && <Alert type="error" message={error} onDismiss={() => setError('')} />}
      {success && <Alert type="success" message={success} onDismiss={() => setSuccess('')} />}

      <section className="card">
        <h3>Add Manual Record (POST /api/predictions)</h3>
        <form onSubmit={handleCreate} className="inline-create-form">
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="Sample text or note"
            aria-label="Prediction text"
          />
          <select
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            aria-label="Prediction label"
          >
            <option value="positive">positive</option>
            <option value="neutral">neutral</option>
            <option value="negative">negative</option>
          </select>
          <input
            type="number"
            step="0.01"
            min="0"
            max="1"
            value={newScore}
            onChange={(e) => setNewScore(e.target.value)}
            aria-label="Confidence score"
          />
          <button type="submit" className="btn btn-primary">
            Add Record
          </button>
        </form>
      </section>

      <section className="card">
        <div className="card-header">
          <h3>Saved Records ({items.length})</h3>
        </div>
        {loading ? (
          <Alert type="loading" message="Loading prediction history..." />
        ) : (
          <DataTable
            items={items}
            editable
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            emptyMessage="No saved records match this filter."
          />
        )}
      </section>
    </div>
  );
}
