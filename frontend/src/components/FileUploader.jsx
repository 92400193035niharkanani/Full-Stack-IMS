import { useEffect, useState } from 'react';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png'];

export default function FileUploader({ onSubmitFile, loading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    setValidationError('');

    if (!file) {
      setSelectedFile(null);
      setPreviewUrl('');
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setPreviewUrl('');
      setValidationError('Please select a JPEG or PNG image file.');
      return;
    }

    if (file.size > MAX_BYTES) {
      setSelectedFile(null);
      setPreviewUrl('');
      setValidationError('Image must be 5 MB or smaller.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!selectedFile) {
      setValidationError('Please choose an image before uploading.');
      return;
    }
    onSubmitFile(selectedFile);
  }

  return (
    <form className="upload-form" onSubmit={handleSubmit}>
      <label className="upload-dropzone" htmlFor="image-upload-input">
        <input
          id="image-upload-input"
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleFileChange}
          disabled={loading}
        />
        <span className="upload-title">
          {selectedFile ? selectedFile.name : 'Choose a JPEG or PNG image'}
        </span>
        <span className="upload-hint">Maximum size: 5 MB</span>
      </label>

      {validationError && <p className="field-error">{validationError}</p>}

      {previewUrl && (
        <div className="image-preview-wrap">
          <img src={previewUrl} alt="Selected preview" className="image-preview" />
          <p className="preview-meta">
            {(selectedFile.size / 1024).toFixed(1)} KB · {selectedFile.type}
          </p>
        </div>
      )}

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || !selectedFile}
        >
          {loading ? 'Classifying...' : 'Upload & Classify'}
        </button>
      </div>
    </form>
  );
}
