import React, { useEffect, useRef, useState } from 'react';
import * as PDFJS from 'pdfjs-dist';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import type { CertificateField } from '../db/database';
import './PDFEditor.css';

PDFJS.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS.version}/pdf.worker.min.js`;

interface PDFEditorProps {
  certificate: any;
  selectedFieldId: string | null;
  onFieldSelect: (fieldId: string) => void;
  onFieldCreate: (field: CertificateField) => void;
  onFieldUpdate: (field: CertificateField) => void;
  onFieldDelete: (fieldId: string) => void;
}

interface SelectionRect {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface FieldRect {
  field: CertificateField;
  pixelX: number;
  pixelY: number;
  pixelWidth: number;
  pixelHeight: number;
}

export const PDFEditor: React.FC<PDFEditorProps> = ({
  certificate,
  selectedFieldId,
  onFieldSelect,
  onFieldCreate,
  onFieldDelete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [pageWidth, setPageWidth] = useState(0);
  const [pageHeight, setPageHeight] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectionRect, setSelectionRect] = useState<SelectionRect | null>(null);
  const [mode, setMode] = useState<'view' | 'draw'>('view');

  // Load PDF from certificate
  useEffect(() => {
    if (!certificate?.pages || certificate.pages.length === 0) return;

    const loadPdf = async () => {
      try {
        const page = certificate.pages[currentPageIndex];
        if (!page || !page.pdfData) return;

        const loadingTask = PDFJS.getDocument({ data: page.pdfData });
        const pdfDoc = await loadingTask.promise;
        setPdf(pdfDoc);
      } catch (err) {
        console.error('Failed to load PDF:', err);
      }
    };

    loadPdf();
  }, [certificate, currentPageIndex]);

  // Render PDF page
  useEffect(() => {
    if (!pdf || !canvasRef.current) return;

    const renderPage = async () => {
      try {
        const page = await pdf.getPage(1) as PDFPageProxy;
        const pageRotation = certificate?.pages?.[currentPageIndex]?.rotation || 0;
        const totalRotation = (rotation + pageRotation) % 360;
        const scale = zoom;
        const viewport = page.getViewport({ scale, rotation: totalRotation });

        const canvas = canvasRef.current!;
        const context = canvas.getContext('2d')!;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        setPageWidth(canvas.width);
        setPageHeight(canvas.height);

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
          canvas: canvas,
        } as any;

        await page.render(renderContext).promise;
      } catch (err) {
        console.error('Failed to render page:', err);
      }
    };

    renderPage();
  }, [pdf, zoom, rotation, certificate, currentPageIndex]);

  // Get fields for current page
  const pageFields = (certificate?.fields || []).filter(
    (f: CertificateField) => f.pageIndex === currentPageIndex
  );

  // Calculate field rectangles in pixel coordinates
  const fieldRects: FieldRect[] = pageFields.map((field: CertificateField) => ({
    field,
    pixelX: (field.x / 612) * pageWidth, // PDF standard: 612pt = 8.5"
    pixelY: (field.y / 792) * pageHeight, // PDF standard: 792pt = 11"
    pixelWidth: (field.width / 612) * pageWidth,
    pixelHeight: (field.height / 792) * pageHeight,
  }));

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (mode !== 'draw') return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;

    setIsDrawing(true);
    setSelectionRect({ startX, startY, endX: startX, endY: startY });
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || !selectionRect) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;

    setSelectionRect({
      ...selectionRect,
      endX: Math.max(0, Math.min(endX, pageWidth)),
      endY: Math.max(0, Math.min(endY, pageHeight)),
    });
  };

  const handleCanvasMouseUp = () => {
    if (!isDrawing || !selectionRect) return;

    setIsDrawing(false);

    const { startX, startY, endX, endY } = selectionRect;
    const minX = Math.min(startX, endX);
    const minY = Math.min(startY, endY);
    const width = Math.abs(endX - startX);
    const height = Math.abs(endY - startY);

    if (width > 10 && height > 10) {
      // Convert pixel coordinates back to PDF coordinates
      const pdfX = (minX / pageWidth) * 612;
      const pdfY = (minY / pageHeight) * 792;
      const pdfWidth = (width / pageWidth) * 612;
      const pdfHeight = (height / pageHeight) * 792;

      const newField: CertificateField = {
        id: `field_${Date.now()}`,
        key: `field_${Date.now()}`,
        label: 'New Field',
        inputType: 'text',
        required: false,
        pageIndex: currentPageIndex,
        x: pdfX,
        y: pdfY,
        width: pdfWidth,
        height: pdfHeight,
        fontSize: 12,
        fontFamily: 'Helvetica',
        textColor: '#000000',
        textAlignment: 'left',
        verticalAlignment: 'top',
        multiline: false,
      };

      onFieldCreate(newField);
      onFieldSelect(newField.id);
    }

    setSelectionRect(null);
  };

  const handleFieldClick = (field: CertificateField) => {
    onFieldSelect(field.id);
  };

  const handleDeleteField = (fieldId: string) => {
    onFieldDelete(fieldId);
  };

  const handleRotateClockwise = () => {
    setRotation((r) => (r + 90) % 360);
  };

  const handleZoomIn = () => {
    setZoom((z) => Math.min(z + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoom((z) => Math.max(z - 0.2, 0.5));
  };

  return (
    <div className="pdf-editor">
      <div className="pdf-editor-toolbar">
        <div className="toolbar-section">
          <label>Page: {currentPageIndex + 1} / {certificate?.pages?.length || 1}</label>
          <button
            onClick={() => setCurrentPageIndex(Math.max(0, currentPageIndex - 1))}
            disabled={currentPageIndex === 0}
            title="Previous page"
          >
            ← Prev
          </button>
          <button
            onClick={() => setCurrentPageIndex(Math.min((certificate?.pages?.length || 1) - 1, currentPageIndex + 1))}
            disabled={currentPageIndex === (certificate?.pages?.length || 1) - 1}
            title="Next page"
          >
            Next →
          </button>
        </div>

        <div className="toolbar-section">
          <button onClick={handleZoomOut} title="Zoom out">
            🔍−
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button onClick={handleZoomIn} title="Zoom in">
            🔍+
          </button>
        </div>

        <div className="toolbar-section">
          <label>Rotation: {rotation}°</label>
          <button onClick={handleRotateClockwise} title="Rotate 90° clockwise">
            ↻ Rotate
          </button>
        </div>

        <div className="toolbar-section">
          <button
            className={`mode-button ${mode === 'view' ? 'active' : ''}`}
            onClick={() => setMode('view')}
          >
            👁️ View
          </button>
          <button
            className={`mode-button ${mode === 'draw' ? 'active' : ''}`}
            onClick={() => setMode('draw')}
          >
            ✏️ Draw Fields
          </button>
        </div>
      </div>

      <div className="pdf-editor-content">
        <div
          className="pdf-canvas-container"
          ref={containerRef}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={() => setIsDrawing(false)}
        >
          <canvas ref={canvasRef} className="pdf-canvas" />

          {/* Field overlays */}
          <div ref={overlayRef} className="pdf-overlay">
            {fieldRects.map(({ field, pixelX, pixelY, pixelWidth, pixelHeight }) => (
              <div
                key={field.id}
                className={`field-box ${selectedFieldId === field.id ? 'selected' : ''}`}
                style={{
                  left: `${pixelX}px`,
                  top: `${pixelY}px`,
                  width: `${pixelWidth}px`,
                  height: `${pixelHeight}px`,
                }}
                onClick={() => handleFieldClick(field)}
              >
                <span className="field-label">{field.label}</span>
              </div>
            ))}

            {/* Selection rectangle during drawing */}
            {selectionRect && (
              <div
                className="selection-rect"
                style={{
                  left: `${Math.min(selectionRect.startX, selectionRect.endX)}px`,
                  top: `${Math.min(selectionRect.startY, selectionRect.endY)}px`,
                  width: `${Math.abs(selectionRect.endX - selectionRect.startX)}px`,
                  height: `${Math.abs(selectionRect.endY - selectionRect.startY)}px`,
                }}
              />
            )}
          </div>
        </div>

        <div className="pdf-editor-sidebar">
          <h3>Fields on Page {currentPageIndex + 1}</h3>
          <div className="field-list">
            {pageFields.length === 0 ? (
              <p className="empty-state">No fields on this page. Draw one to start!</p>
            ) : (
              pageFields.map((field: CertificateField) => (
                <div
                  key={field.id}
                  className={`field-item ${selectedFieldId === field.id ? 'selected' : ''}`}
                  onClick={() => handleFieldClick(field)}
                >
                  <div className="field-item-header">
                    <span className="field-item-label">{field.label}</span>
                    <button
                      className="btn-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteField(field.id);
                      }}
                    >
                      ✕
                    </button>
                  </div>
                  <small className="field-item-type">{field.inputType}</small>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
