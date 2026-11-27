import { useEffect, useRef, useState } from 'react';
import Alert from '../components/Alert';
import { analyzeSentiment, extractErrorMessage } from '../services/api';

const SpeechRecognitionAPI =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

export default function Sentiment() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  function toggleSpeechInput() {
    if (!SpeechRecognitionAPI) {
      setError('Web Speech API is not supported in this browser. Please type your text below.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    setError('');
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((res) => res[0].transcript)
        .join('');
      setText(transcript);
    };

    recognition.onerror = () => {
      setError('Microphone capture failed or permission was denied.');
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) {
      setError('Please enter or speak some text to analyze.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await analyzeSentiment(cleaned);
      setResult(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Sentiment analysis request failed.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Sentiment Analysis &amp; Web Speech</h2>
          <p className="muted">
            Experiment 6 &amp; 9 · Convert speech to text in the browser or type text, then POST to /api/sentiment
          </p>
        </div>
      </div>

      <section className="card">
        <form onSubmit={handleSubmit} className="stack-form">
          <div className="form-top-row">
            <label htmlFor="sentiment-input" className="field-label">
              Input Text
            </label>
            <button
              type="button"
              className={`btn btn-sm ${listening ? 'btn-danger' : 'btn-secondary'}`}
              onClick={toggleSpeechInput}
              disabled={loading}
            >
              {listening ? 'Stop Microphone' : '🎤 Speak (en-IN)'}
            </button>
          </div>

          {!SpeechRecognitionAPI && (
            <p className="hint-text">
              Browser speech recognition is unavailable here; fallback text input is active.
            </p>
          )}

          <textarea
            id="sentiment-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a sentence or use the microphone button (e.g., The application is easy to use and fast!)"
            disabled={loading}
          />

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze Sentiment'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={loading || !text}
              onClick={() => {
                setText('');
                setResult(null);
                setError('');
              }}
            >
              Clear
            </button>
          </div>
        </form>
      </section>

      {loading && <Alert type="loading" message="Analyzing sentiment..." />}
      {error && <Alert type="error" message={error} onDismiss={() => setError('')} />}

      {result && (
        <section className="card result-card">
          <div className="card-header">
            <h3>Prediction Result</h3>
            <span className={`pill pill-label-${result.label}`}>{result.label}</span>
          </div>
          <div className="result-metrics">
            <div>
              <span className="muted">Confidence Score</span>
              <strong>{result.score}</strong>
            </div>
            <div>
              <span className="muted">VADER Compound</span>
              <strong>{result.compound}</strong>
            </div>
            {result.breakdown && (
              <div>
                <span className="muted">Pos / Neu / Neg</span>
                <strong>
                  {result.breakdown.positive} / {result.breakdown.neutral} / {result.breakdown.negative}
                </strong>
              </div>
            )}
          </div>
          <p className="result-text">“{result.text}”</p>
        </section>
      )}
    </div>
  );
}
