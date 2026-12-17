import React, { useState, useEffect } from 'react';
import type { CertificateField } from '../db/database';
import './FieldConfigPanel.css';

interface FieldConfigPanelProps {
  field: CertificateField | null;
  onUpdate: (field: CertificateField) => void;
  onClose: () => void;
}

const FieldConfigPanel: React.FC<FieldConfigPanelProps> = ({
  field,
  onUpdate,
  onClose,
}) => {
  const [formData, setFormData] = useState<CertificateField | null>(null);

  useEffect(() => {
    setFormData(field);
  }, [field]);

  if (!formData) {
    return (
      <div className="field-config-panel empty">
        <p>Select a field to edit its properties</p>
      </div>
    );
  }

  const handleChange = (key: keyof CertificateField, value: any) => {
    setFormData((prev) => {
      if (!prev) return prev;
      return { ...prev, [key]: value };
    });
  };

  const handleSave = () => {
    if (formData) {
      onUpdate(formData);
    }
  };

  return (
    <div className="field-config-panel">
      <div className="field-config-header">
        <h3>Field Properties</h3>
        <button className="btn-close" onClick={onClose} title="Close panel">
          ✕
        </button>
      </div>

      <div className="field-config-content">
        {/* Basic Info */}
        <div className="config-section">
          <h4>Basic Information</h4>

          <div className="form-group">
            <label>Field Key *</label>
            <input
              type="text"
              value={formData.key}
              onChange={(e) => handleChange('key', e.target.value)}
              placeholder="e.g. recipientName"
              disabled
            />
            <small>Unique identifier (cannot be changed)</small>
          </div>

          <div className="form-group">
            <label>Display Label *</label>
            <input
              type="text"
              value={formData.label}
              onChange={(e) => handleChange('label', e.target.value)}
              placeholder="e.g. Recipient Name"
            />
          </div>

          <div className="form-group">
            <label>Input Type</label>
            <select
              value={formData.inputType}
              onChange={(e) =>
                handleChange('inputType', e.target.value as any)
              }
            >
              <option value="text">Text</option>
              <option value="multiline">Multiline Text</option>
              <option value="date">Date</option>
              <option value="number">Number</option>
            </select>
          </div>

          <div className="form-group checkbox">
            <input
              type="checkbox"
              id="required"
              checked={formData.required}
              onChange={(e) => handleChange('required', e.target.checked)}
            />
            <label htmlFor="required">Required Field</label>
          </div>
        </div>

        {/* Position and Size */}
        <div className="config-section">
          <h4>Position & Size</h4>

          <div className="form-group">
            <label>Page</label>
            <input
              type="number"
              value={formData.pageIndex + 1}
              disabled
              min="1"
            />
            <small>Page number (read-only)</small>
          </div>

          <div className="coords-group">
            <div className="form-group">
              <label>X Position (pt)</label>
              <input
                type="number"
                value={Math.round(formData.x)}
                onChange={(e) => handleChange('x', parseFloat(e.target.value))}
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Y Position (pt)</label>
              <input
                type="number"
                value={Math.round(formData.y)}
                onChange={(e) => handleChange('y', parseFloat(e.target.value))}
                min="0"
              />
            </div>
          </div>

          <div className="coords-group">
            <div className="form-group">
              <label>Width (pt)</label>
              <input
                type="number"
                value={Math.round(formData.width)}
                onChange={(e) =>
                  handleChange('width', parseFloat(e.target.value))
                }
                min="20"
              />
            </div>
            <div className="form-group">
              <label>Height (pt)</label>
              <input
                type="number"
                value={Math.round(formData.height)}
                onChange={(e) =>
                  handleChange('height', parseFloat(e.target.value))
                }
                min="12"
              />
            </div>
          </div>

          <small style={{ color: '#666' }}>
            Coordinates in PDF points (72pt = 1 inch)
          </small>
        </div>

        {/* Font & Text */}
        <div className="config-section">
          <h4>Font & Text</h4>

          <div className="form-group">
            <label>Font Size (pt)</label>
            <input
              type="number"
              value={formData.fontSize}
              onChange={(e) =>
                handleChange('fontSize', parseFloat(e.target.value))
              }
              min="8"
              max="72"
            />
          </div>

          <div className="form-group">
            <label>Font Family</label>
            <select
              value={formData.fontFamily || 'Helvetica'}
              onChange={(e) => handleChange('fontFamily', e.target.value)}
            >
              <option value="Helvetica">Helvetica</option>
              <option value="Times-Roman">Times Roman</option>
              <option value="Courier">Courier</option>
              <option value="NotoSans">Noto Sans</option>
            </select>
          </div>

          <div className="form-group">
            <label>Text Color</label>
            <div className="color-input-group">
              <input
                type="color"
                value={formData.textColor || '#000000'}
                onChange={(e) => handleChange('textColor', e.target.value)}
              />
              <input
                type="text"
                value={formData.textColor || '#000000'}
                onChange={(e) => handleChange('textColor', e.target.value)}
                placeholder="#000000"
                size={10}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Text Alignment</label>
            <div className="alignment-buttons">
              {(['left', 'center', 'right'] as const).map((align) => (
                <button
                  key={align}
                  className={`align-btn ${
                    formData.textAlignment === align ? 'active' : ''
                  }`}
                  onClick={() => handleChange('textAlignment', align)}
                  title={`Align ${align}`}
                >
                  {align === 'left' && '←'}
                  {align === 'center' && '↔'}
                  {align === 'right' && '→'}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Vertical Alignment</label>
            <div className="alignment-buttons">
              {(['top', 'middle', 'bottom'] as const).map((align) => (
                <button
                  key={align}
                  className={`align-btn ${
                    formData.verticalAlignment === align ? 'active' : ''
                  }`}
                  onClick={() => handleChange('verticalAlignment', align)}
                  title={`Align ${align}`}
                >
                  {align === 'top' && '↑'}
                  {align === 'middle' && '↕'}
                  {align === 'bottom' && '↓'}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group checkbox">
            <input
              type="checkbox"
              id="multiline"
              checked={formData.multiline || false}
              onChange={(e) => handleChange('multiline', e.target.checked)}
            />
            <label htmlFor="multiline">Enable Text Wrapping</label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="config-actions">
          <button className="btn-primary" onClick={handleSave}>
            Save Changes
          </button>
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default FieldConfigPanel;
