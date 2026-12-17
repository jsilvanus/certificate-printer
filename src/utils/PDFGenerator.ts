import { PDFDocument, PDFPage, rgb } from 'pdf-lib';
import type { CertificateField } from '../db/database';

export interface FormValues {
  [key: string]: string;
}

export class PDFGenerator {
  private certificate: any;
  private rotationRules: string;

  constructor(certificate: any, rotationRules: string = 'none') {
    this.certificate = certificate;
    this.rotationRules = rotationRules;
  }

  async generatePdf(formValues: FormValues): Promise<Blob> {
    // Load the original PDF
    const pdfDoc = await PDFDocument.create();

    // Copy pages from original PDF
    if (!this.certificate.pages || this.certificate.pages.length === 0) {
      throw new Error('Certificate has no pages');
    }

    // Copy each page from the original PDFs
    const pages: PDFPage[] = [];
    for (const page of this.certificate.pages) {
      if (!page.pdfData) {
        throw new Error('Page data is missing');
      }

      // Load the original PDF for this page
      const originalPdf = await PDFDocument.load(page.pdfData);
      const [copiedPage] = await pdfDoc.copyPages(originalPdf, [0]); // Copy first page (single page per file)

      // Apply page-specific rotation if configured
      let rotation = page.rotation || 0;

      // Apply rule-based rotation
      const pageIndex = pages.length;
      rotation = this.applyRotationRules(rotation, pageIndex);

      // Set the rotation on the copied page
      if (rotation > 0) {
        copiedPage.setRotation(rotation);
      }

      pages.push(copiedPage);
      pdfDoc.addPage(copiedPage);
    }

    // Insert text fields into the pages
    if (this.certificate.fields) {
      for (const field of this.certificate.fields) {
        this.insertFieldText(pdfDoc, field, formValues[field.id]);
      }
    }

    // Convert to PDF bytes
    const pdfBytes = await pdfDoc.save();
    return new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
  }

  private insertFieldText(pdfDoc: PDFDocument, field: CertificateField, value: string): void {
    if (!value || !value.trim()) {
      return; // Skip empty fields
    }

    const page = pdfDoc.getPage(field.pageIndex);
    if (!page) {
      console.warn(`Page ${field.pageIndex} not found`);
      return;
    }

    // Get page dimensions
    const { height: pageHeight } = page.getSize();

    // PDF coordinates origin is bottom-left, convert from top-left
    const pdfY = pageHeight - field.y - field.height;

    // Parse color (expect format like "#000000")
    const textColor = this.parseColor(field.textColor);

    // Get font size
    const fontSize = field.fontSize || 12;

    // Handle multiline text
    let textValue = value;
    if (field.multiline && field.width) {
      // Basic text wrapping
      textValue = this.wrapText(value, field.width, fontSize, field.fontFamily);
    }

    // Draw the text
    try {
      page.drawText(textValue, {
        x: field.x,
        y: pdfY,
        size: fontSize,
        color: textColor,
        maxWidth: field.width,
        lineHeight: fontSize * 1.4,
        wordBreaks: field.multiline ? undefined : [],
      });
    } catch (error) {
      console.error(`Error drawing text for field ${field.id}:`, error);
    }
  }

  private parseColor(colorString: string): ReturnType<typeof rgb> {
    // Parse hex color like "#FF0000" or "#F00"
    let hex = colorString.replace('#', '');

    if (hex.length === 3) {
      // Convert short form #RGB to #RRGGBB
      hex = hex
        .split('')
        .map((char) => char + char)
        .join('');
    }

    if (hex.length !== 6) {
      return rgb(0, 0, 0); // Default to black
    }

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    return rgb(r / 255, g / 255, b / 255);
  }

  private wrapText(text: string, maxWidth: number, fontSize: number, _fontFamily: string): string {
    // Simple word-wrap algorithm
    // This is a basic implementation; a full implementation would measure actual character widths
    const averageCharWidth = fontSize * 0.5; // Approximate
    const maxCharsPerLine = Math.floor(maxWidth / averageCharWidth);

    if (maxCharsPerLine <= 0) {
      return text; // Can't wrap if box is too small
    }

    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      if ((currentLine + word).length > maxCharsPerLine) {
        if (currentLine) {
          lines.push(currentLine.trim());
        }
        currentLine = word;
      } else {
        currentLine += (currentLine ? ' ' : '') + word;
      }
    }

    if (currentLine) {
      lines.push(currentLine.trim());
    }

    return lines.join('\n');
  }

  private applyRotationRules(baseRotation: number, pageIndex: number): number {
    // Apply rule-based rotation on top of base rotation
    let additionalRotation = 0;

    switch (this.rotationRules) {
      case 'page2':
        // Rotate only page 2 (index 1)
        if (pageIndex === 1) {
          additionalRotation = 90;
        }
        break;

      case 'even':
        // Rotate even pages (2, 4, 6... = indices 1, 3, 5...)
        if ((pageIndex + 1) % 2 === 0) {
          additionalRotation = 90;
        }
        break;

      case 'odd':
        // Rotate odd pages (1, 3, 5... = indices 0, 2, 4...)
        if ((pageIndex + 1) % 2 === 1) {
          additionalRotation = 90;
        }
        break;

      case 'none':
      default:
        // No automatic rotation
        break;
    }

    // Combine rotations, ensuring result is 0-270
    return (baseRotation + additionalRotation) % 360;
  }
}
