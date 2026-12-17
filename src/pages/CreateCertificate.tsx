import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PDFUpload from '../components/PDFUpload';
import { useCertificates } from '../hooks/useCertificates';
import './CreateCertificate.css';

interface CreateCertificateProps {
  onNavigate: (path: string) => void;
}

const CreateCertificate: React.FC<CreateCertificateProps> = () => {
  const navigate = useNavigate();
  const { createCertificate, error } = useCertificates();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [creating, setCreating] = useState(false);

  const handleFilesSelected = (files: File[]) => {
    setUploadedFiles([...uploadedFiles, ...files]);
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      alert('Please enter a certificate name');
      return;
    }

    if (uploadedFiles.length === 0) {
      alert('Please upload at least one PDF file');
      return;
    }

    try {
      setCreating(true);

      const buffers = await Promise.all(
        uploadedFiles.map(
          (file) =>
            new Promise<ArrayBuffer>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = (e) => resolve(e.target?.result as ArrayBuffer);
              reader.onerror = reject;
              reader.readAsArrayBuffer(file);
            })
        )
      );

      const certId = await createCertificate(name, description, buffers);
      navigate(`/edit/${certId}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create certificate');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="create-certificate">
      <div className="create-certificate-header">
        <h1>Create New Certificate</h1>
        <p>Define a new certificate template by uploading PDF files and configuring fields.</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleCreate(); }}>
        <div className="form-group">
          <label htmlFor="name">Certificate Name *</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Completion Certificate"
            disabled={creating}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description of this certificate"
            disabled={creating}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>PDF Files *</label>
          <PDFUpload 
            onFilesSelected={handleFilesSelected}
            disabled={creating}
          />
        </div>

        {uploadedFiles.length > 0 && (
          <div className="form-group">
            <label>Uploaded Files ({uploadedFiles.length})</label>
            <div className="file-list">
              {uploadedFiles.map((file, idx) => (
                <div key={idx} className="file-item">
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">({(file.size / 1024).toFixed(1)} KB)</span>
                  <button
                    type="button"
                    className="btn-remove"
                    onClick={() => handleRemoveFile(idx)}
                    disabled={creating}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && <div className="form-error">{error}</div>}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/')}
            disabled={creating}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={creating || !name.trim() || uploadedFiles.length === 0}
          >
            {creating ? 'Creating...' : 'Create Certificate'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCertificate;
