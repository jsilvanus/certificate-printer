import { useEffect, useRef, useState } from 'react';
import * as PDFJS from 'pdfjs-dist';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import './PDFViewer.css';

PDFJS.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS.version}/pdf.worker.min.js`;

interface PDFViewerProps {
  pdfData: ArrayBuffer;
  pageIndex: number;
  rotation?: number;
  zoom?: number;
  onPageLoad?: (pageWidth: number, pageHeight: number) => void;
}

export const PDFViewer: React.FC<PDFViewerProps> = ({
  pdfData,
  pageIndex,
  rotation = 0,
  zoom = 1,
  onPageLoad,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPdf = async () => {
      try {
        setLoading(true);
        const loadingTask = PDFJS.getDocument({ data: pdfData });
        const pdf = await loadingTask.promise;
        setPdf(pdf);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load PDF');
      } finally {
        setLoading(false);
      }
    };

    if (pdfData) {
      loadPdf();
    }
  }, [pdfData]);

  useEffect(() => {
    const renderPage = async () => {
      if (!pdf || !canvasRef.current) return;

      try {
        setLoading(true);
        const page = await pdf.getPage(pageIndex + 1) as PDFPageProxy;
        
        const scale = zoom;
        const viewport = page.getViewport({ scale, rotation });

        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
          canvas: canvas,
        } as const;

        await page.render(renderContext).promise;

        // Notify parent about page dimensions from viewport
        if (onPageLoad) {
          onPageLoad(viewport.width / scale, viewport.height / scale);
        }

        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to render page');
      } finally {
        setLoading(false);
      }
    };

    if (pdf && pageIndex >= 0 && pageIndex < pdf.numPages) {
      renderPage();
    }
  }, [pdf, pageIndex, rotation, zoom, onPageLoad]);

  if (error) {
    return <div className="pdf-viewer-error">Error: {error}</div>;
  }

  return (
    <div className="pdf-viewer">
      {loading && <div className="pdf-viewer-loading">Loading...</div>}
      <canvas ref={canvasRef} className="pdf-canvas" />
    </div>
  );
};
