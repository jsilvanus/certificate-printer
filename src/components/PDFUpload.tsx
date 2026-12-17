import React, { useRef } from 'react';
import './PDFUpload.css';

interface PDFUploadProps {
  onFilesSelected: (files: File[]) => void;
  accepting?: boolean;
  disabled?: boolean;
}

export const PDFUpload: React.FC<PDFUploadProps> = ({ 
  onFilesSelected, 
  accepting = false,
  disabled = false 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const pdfFiles = files.filter(f => f.type === 'application/pdf');
    
    if (pdfFiles.length !== files.length) {
      alert('Only PDF files are supported.');
    }
    
    if (pdfFiles.length > 0) {
      onFilesSelected(pdfFiles);
    }

    // Reset input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = Array.from(e.dataTransfer.files || []);
    const pdfFiles = files.filter(f => f.type === 'application/pdf');
    
    if (pdfFiles.length !== files.length) {
      alert('Only PDF files are supported.');
    }
    
    if (pdfFiles.length > 0) {
      onFilesSelected(pdfFiles);
    }
  };

  return (
    <div 
      className={`pdf-upload ${accepting ? 'accepting' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        onChange={handleFileChange}
        disabled={disabled}
        style={{ display: 'none' }}
      />
      <div className="pdf-upload-icon">📄</div>
      <h3>Upload PDF Files</h3>
      <p>Click to select or drag and drop PDF files here</p>
    </div>
  );
};

export default PDFUpload;
