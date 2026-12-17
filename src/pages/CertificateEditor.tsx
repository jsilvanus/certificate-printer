import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PDFEditor } from '../components/PDFEditor';
import FieldConfigPanel from '../components/FieldConfigPanel';
import { useCertificates } from '../hooks/useCertificates';
import type { CertificateField } from '../db/database';
import './CertificateEditor.css';

const CertificateEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { certificates, updateCertificate, deleteCertificate } =
    useCertificates();

  const [certificate, setCertificate] = useState<any | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    if (id && certificates) {
      const cert = certificates.find((c) => c.id === id);
      setCertificate(cert || null);
    }
  }, [id, certificates]);

  if (!certificate) {
    return (
      <div className="certificate-editor loading">
        <p>Loading certificate...</p>
      </div>
    );
  }

  const handleFieldSelect = (fieldId: string) => {
    setSelectedFieldId(fieldId);
    setPanelOpen(true);
  };

  const handleFieldDeselect = () => {
    setSelectedFieldId(null);
    setPanelOpen(false);
  };

  const handleFieldCreate = (newField: CertificateField) => {
    const updatedCert = {
      ...certificate,
      fields: [...(certificate.fields || []), newField],
    };
    setCertificate(updatedCert);
    setSelectedFieldId(newField.id);
    setPanelOpen(true);
  };

  const handleFieldUpdate = (updatedField: CertificateField) => {
    const updatedCert = {
      ...certificate,
      fields: (certificate.fields || []).map((f: CertificateField) =>
        f.id === updatedField.id ? updatedField : f
      ),
    };
    setCertificate(updatedCert);
    setSaveMessage('Field updated. Save to persist changes.');
  };

  const handleFieldDelete = (fieldId: string) => {
    const updatedCert = {
      ...certificate,
      fields: (certificate.fields || []).filter(
        (f: CertificateField) => f.id !== fieldId
      ),
    };
    setCertificate(updatedCert);
    setSelectedFieldId(null);
    setPanelOpen(false);
    setSaveMessage('Field deleted. Save to persist changes.');
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateCertificate(certificate);
      setSaveMessage('Certificate saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      setSaveMessage('Error saving certificate');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        `Delete certificate "${certificate.name}" and all its fields? This cannot be undone.`
      )
    ) {
      try {
        await deleteCertificate(certificate.id);
        navigate('/');
      } catch (error) {
        alert('Error deleting certificate');
      }
    }
  };

  const selectedField = certificate.fields?.find(
    (f: CertificateField) => f.id === selectedFieldId
  );

  return (
    <div className="certificate-editor">
      <div className="editor-header">
        <div className="header-left">
          <button
            className="btn-back"
            onClick={() => navigate('/')}
            title="Go back to certificate list"
          >
            ← Back
          </button>
          <div className="header-title">
            <h1>{certificate.name}</h1>
            {certificate.description && (
              <p className="subtitle">{certificate.description}</p>
            )}
          </div>
        </div>
        <div className="header-right">
          {saveMessage && (
            <div
              className={`save-message ${
                saveMessage.includes('Error') ? 'error' : 'success'
              }`}
            >
              {saveMessage}
            </div>
          )}
          <button
            className="btn-save"
            onClick={handleSave}
            disabled={isSaving}
            title="Save certificate changes"
          >
            {isSaving ? 'Saving...' : '💾 Save'}
          </button>
          <button
            className="btn-delete"
            onClick={handleDelete}
            title="Delete this certificate"
          >
            🗑 Delete
          </button>
        </div>
      </div>

      <div className="editor-container">
        <PDFEditor
          certificate={certificate}
          selectedFieldId={selectedFieldId}
          onFieldSelect={handleFieldSelect}
          onFieldCreate={handleFieldCreate}
          onFieldUpdate={handleFieldUpdate}
          onFieldDelete={handleFieldDelete}
        />

        {panelOpen && (
          <FieldConfigPanel
            field={selectedField || null}
            onUpdate={handleFieldUpdate}
            onClose={handleFieldDeselect}
          />
        )}
      </div>

      <div className="editor-footer">
        <div className="footer-info">
          <span>
            {certificate.pages?.length || 0} page(s) •{' '}
            {certificate.fields?.length || 0} field(s)
          </span>
        </div>
        <div className="footer-tips">
          <p>
            💡 Tip: Hold Ctrl and drag on the PDF to draw new fields. Click
            fields to edit them.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CertificateEditor;
