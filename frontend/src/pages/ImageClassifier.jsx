import { useState } from 'react';
import Alert from '../components/Alert';
import FileUploader from '../components/FileUploader';
import { classifyImageFile, extractErrorMessage } from '../services/api';

export default function ImageClassifier() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleUpload(file) {
    setLoading(true);
    setError('');
    setPrediction(null);

    try {
      const data = await classifyImageFile(file);
      setPrediction(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Image classification failed.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Image Classification Interface</h2>
          <p className="muted">
            Experiment 8 · Upload JPEG/PNG via multipart/form-data to POST /api/classify
          </p>
        </div>
      </div>

      <section className="card">
        <FileUploader onSubmitFile={handleUpload} loading={loading} />
      </section>

      {loading && <Alert type="loading" message="Validating and classifying image..." />}
      {error && <Alert type="error" message={error} onDismiss={() => setError('')} />}

      {prediction && (
        <section className="card result-card">
          <div className="card-header">
            <h3>Classification Output</h3>
            <span className="pill pill-image">{prediction.label}</span>
          </div>
          <div className="result-metrics">
            <div>
              <span className="muted">Confidence</span>
              <strong>{prediction.confidence}</strong>
            </div>
            <div>
              <span className="muted">Dimensions</span>
              <strong>
                {prediction.details?.width} × {prediction.details?.height}
              </strong>
            </div>
            <div>
              <span className="muted">Format</span>
              <strong>{prediction.details?.format}</strong>
            </div>
            {prediction.details?.dominant_rgb && (
              <div>
                <span className="muted">Mean RGB</span>
                <strong className="rgb-chip">
                  <span
                    className="color-dot"
                    style={{
                      backgroundColor: `rgb(${prediction.details.dominant_rgb.join(',')})`,
                    }}
                  />
                  {prediction.details.dominant_rgb.join(', ')}
                </strong>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
