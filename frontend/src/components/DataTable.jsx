import { useState } from 'react';

export default function DataTable({
  items = [],
  onUpdate,
  onDelete,
  editable = false,
  emptyMessage = 'No predictions saved yet.',
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftLabel, setDraftLabel] = useState('');

  if (!items.length) {
    return <p className="empty-state">{emptyMessage}</p>;
  }

  function startEdit(item) {
    setEditingId(item.id);
    setDraftLabel(item.label || '');
  }

  async function saveEdit(id) {
    if (!draftLabel.trim()) return;
    await onUpdate?.(id, { label: draftLabel.trim() });
    setEditingId(null);
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Input / Description</th>
            <th>Label</th>
            <th>Score</th>
            <th>Created</th>
            {editable && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id || `${item.text}-${item.created_at}`}>
              <td>
                <span className={`pill pill-${item.type || 'sentiment'}`}>
                  {item.type || 'sentiment'}
                </span>
              </td>
              <td className="cell-text">{item.text}</td>
              <td>
                {editingId === item.id ? (
                  <input
                    type="text"
                    className="inline-input"
                    value={draftLabel}
                    onChange={(e) => setDraftLabel(e.target.value)}
                    aria-label="Edit label"
                  />
                ) : (
                  <span className={`pill pill-label-${String(item.label).toLowerCase()}`}>
                    {item.label}
                  </span>
                )}
              </td>
              <td>{item.score ?? item.confidence ?? '—'}</td>
              <td className="cell-date">
                {item.created_at
                  ? new Date(item.created_at).toLocaleString()
                  : '—'}
              </td>
              {editable && (
                <td className="cell-actions">
                  {editingId === item.id ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => saveEdit(item.id)}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => startEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => onDelete?.(item.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
