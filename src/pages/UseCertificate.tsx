import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCertificates } from '../hooks/useCertificates';
import { PDFGenerator } from '../utils/PDFGenerator';
import type { CertificateField } from '../db/database';
import './UseCertificate.css';

interface FormValues {
  [key: string]: string;
}

interface ValidationErrors {
  [key: string]: string;
}

const UseCertificate: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { certificates } = useCertificates();

  const [certificate, setCertificate] = useState<any | null>(null);
  const [formValues, setFormValues] = useState<FormValues>({});
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPdf, setGeneratedPdf] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [currentPreviewPage, setCurrentPreviewPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showPreview, setShowPreview] = useState(false);
  const [rotationRules, setRotationRules] = useState<string>('none');

  useEffect(() => {
    if (id && certificates) {
      const cert = certificates.find((c) => c.id === id);
      setCertificate(cert || null);

      // Initialize form values with empty strings
      if (cert?.fields) {
        const initialValues: FormValues = {};
        cert.fields.forEach((field: CertificateField) => {
          initialValues[field.id] = '';
        });
        setFormValues(initialValues);
      }
    }
  }, [id, certificates]);

  if (!certificate) {
    return (
      <div className="use-certificate loading">
        <p>Loading certificate...</p>
      </div>
    );
  }

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    certificate.fields?.forEach((field: CertificateField) => {
      if (field.required && !formValues[field.id]?.trim()) {
        errors[field.id] = `${field.label} is required`;
      }

      if (formValues[field.id]) {
        // Validate by input type
        if (field.inputType === 'date') {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(formValues[field.id])) {
            errors[field.id] = 'Invalid date format (YYYY-MM-DD)';
          }
        } else if (field.inputType === 'number') {
          if (!/^-?\d+(\.\d+)?$/.test(formValues[field.id])) {
            errors[field.id] = 'Invalid number format';
          }
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (fieldId: string, value: string) => {
    setFormValues((prev) => ({
      ...prev,
      [fieldId]: value,
    }));

    // Clear error for this field when user starts typing
    if (validationErrors[fieldId]) {
      setValidationErrors((prev) => {
        const updated = { ...prev };
        delete updated[fieldId];
        return updated;
      });
    }
  };

  const handleGeneratePdf = async () => {
    if (!validateForm()) {
      return;
    }

    setIsGenerating(true);
    try {
      const generator = new PDFGenerator(certificate, rotationRules);
      const pdfBlob = await generator.generatePdf(formValues);

      setGeneratedPdf(pdfBlob);
      const url = URL.createObjectURL(pdfBlob);
      setPreviewUrl(url);
      setShowPreview(true);
      setCurrentPreviewPage(1);

      // Get page count using pdf-lib
      const { PDFDocument } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.load(await pdfBlob.arrayBuffer());
      setTotalPages(pdfDoc.getPageCount());
    } catch (error) {
      alert(`Error generating PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!generatedPdf) return;

    const url = URL.createObjectURL(generatedPdf);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${certificate.name.replace(/\s+/g, '_')}_generated.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    if (!generatedPdf) return;

    const url = URL.createObjectURL(generatedPdf);
    const printWindow = window.open(url);
    if (printWindow) {
      printWindow.addEventListener('load', () => {
        printWindow.print();
      });
    }
  };

  const handleGenerateAnother = () => {
    // Reset form but keep certificate loaded
    const initialValues: FormValues = {};
    certificate.fields?.forEach((field: CertificateField) => {
      initialValues[field.id] = '';
    });
    setFormValues(initialValues);
    setValidationErrors({});
    setGeneratedPdf(null);
    setPreviewUrl('');
    setShowPreview(false);
  };

  const handleRotationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRotationRules(e.target.value);
  };

  const sortedFields = certificate.fields
    ? [...certificate.fields].sort((a: CertificateField, b: CertificateField) => {
        if (a.pageIndex !== b.pageIndex) {
          return a.pageIndex - b.pageIndex;
        }
        return a.y - b.y;
      })
    : [];

  const fieldsByPage = sortedFields.reduce((acc: Record<number, CertificateField[]>, field: CertificateField) => {
    if (!acc[field.pageIndex]) {
      acc[field.pageIndex] = [];
    }
    acc[field.pageIndex].push(field);
    return acc;
  }, {});

  return (
    <div className="use-certificate">
      <div className="use-header">
        <button className="btn-back" onClick={() => navigate('/')}>
          ← Back
        </button>
        <div className="use-title">
          <h1>Generate Certificate</h1>
          <p>{certificate.name}</p>
          {certificate.description && <p className="subtitle">{certificate.description}</p>}
        </div>
      </div>

      <div className="use-container">
        {!showPreview ? (
          <div className="use-form-section">
            <div className="use-form-header">
              <h2>Fill in Certificate Details</h2>
              <div className="rotation-controls">
                <label htmlFor="rotation">Page Rotation:</label>
                <select
                  id="rotation"
                  value={rotationRules}
                  onChange={handleRotationChange}
                  title="How to rotate pages in the generated PDF"
                >
                  <option value="none">No rotation</option>
                  <option value="page2">Rotate page 2 only</option>
                  <option value="even">Rotate even pages (2, 4, 6...)</option>
                  <option value="odd">Rotate odd pages (1, 3, 5...)</option>
                </select>
              </div>
            </div>

            {Object.keys(fieldsByPage).length === 0 ? (
              <div className="no-fields">
                <p>No fields configured for this certificate.</p>
                <button className="btn btn-secondary" onClick={() => navigate(`/edit/${id}`)}>
                  Edit Certificate
                </button>
              </div>
            ) : (
              <div className="use-form">
                {Object.entries(fieldsByPage).map(([pageNum, fields]) => (
                  <div key={pageNum} className="form-page-section">
                    <div className="form-page-header">Page {parseInt(pageNum) + 1}</div>
                    <div className="form-fields">
                      {(fields as CertificateField[]).map((field) => (
                        <div
                          key={field.id}
                          className={`form-group ${validationErrors[field.id] ? 'error' : ''}`}
                        >
                          <label htmlFor={field.id}>
                            {field.label}
                            {field.required && <span className="required">*</span>}
                          </label>

                          {field.inputType === 'multiline' ? (
                            <textarea
                              id={field.id}
                              value={formValues[field.id] || ''}
                              onChange={(e) => handleInputChange(field.id, e.target.value)}
                              placeholder={`Enter ${field.label.toLowerCase()}`}
                              rows={4}
                            />
                          ) : field.inputType === 'date' ? (
                            <input
                              id={field.id}
                              type="date"
                              value={formValues[field.id] || ''}
                              onChange={(e) => handleInputChange(field.id, e.target.value)}
                            />
                          ) : field.inputType === 'number' ? (
                            <input
                              id={field.id}
                              type="number"
                              value={formValues[field.id] || ''}
                              onChange={(e) => handleInputChange(field.id, e.target.value)}
                              placeholder={`Enter ${field.label.toLowerCase()}`}
                            />
                          ) : (
                            <input
                              id={field.id}
                              type="text"
                              value={formValues[field.id] || ''}
                              onChange={(e) => handleInputChange(field.id, e.target.value)}
                              placeholder={`Enter ${field.label.toLowerCase()}`}
                            />
                          )}

                          {validationErrors[field.id] && (
                            <div className="field-error">{validationErrors[field.id]}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="use-actions">
              <button
                className="btn btn-secondary"
                onClick={() => navigate('/')}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleGeneratePdf}
                disabled={isGenerating || Object.keys(fieldsByPage).length === 0}
              >
                {isGenerating ? 'Generating...' : '📄 Generate PDF'}
              </button>
            </div>
          </div>
        ) : (
          <div className="use-preview-section">
            <div className="preview-header">
              <h2>Preview Certificate</h2>
              <div className="preview-nav">
                <button
                  onClick={() => setCurrentPreviewPage(Math.max(1, currentPreviewPage - 1))}
                  disabled={currentPreviewPage === 1}
                  title="Previous page"
                >
                  ← Prev
                </button>
                <span className="page-info">
                  Page {currentPreviewPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPreviewPage(Math.min(totalPages, currentPreviewPage + 1))}
                  disabled={currentPreviewPage === totalPages}
                  title="Next page"
                >
                  Next →
                </button>
              </div>
            </div>

            <div className="preview-container">
              <iframe
                src={`${previewUrl}#page=${currentPreviewPage}`}
                title="PDF Preview"
                className="pdf-iframe"
              />
            </div>

            <div className="preview-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowPreview(false)}
              >
                ← Back to Form
              </button>
              <button
                className="btn btn-secondary"
                onClick={handlePrintPdf}
                title="Print the generated certificate"
              >
                🖨️ Print
              </button>
              <button
                className="btn btn-primary"
                onClick={handleDownloadPdf}
                title="Download certificate as PDF"
              >
                💾 Download PDF
              </button>
              <button
                className="btn btn-primary"
                onClick={handleGenerateAnother}
                title="Generate another certificate from this template"
              >
                ✏️ Generate Another
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="use-footer">
        <p>✓ All processing happens locally. No data is sent to any server.</p>
      </div>
    </div>
  );
};

export default UseCertificate;
