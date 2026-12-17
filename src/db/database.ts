import Dexie, { type Table } from 'dexie';

export interface Certificate {
  id?: number;
  name: string;
  description: string;
  pdfFiles: ArrayBuffer[]; // Store original PDF data
  pageCount: number;
  fieldCount: number;
  createdAt: Date;
  modifiedAt: Date;
  pages: CertificatePage[];
  fields: CertificateField[];
}

export interface CertificatePage {
  id?: number;
  pageIndex: number;
  rotation: number; // 0, 90, 180, 270
}

export interface CertificateField {
  id?: number;
  key: string;
  label: string;
  inputType: 'text' | 'date' | 'number' | 'multiline';
  required: boolean;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: string;
  textColor: string;
  textAlignment: 'left' | 'center' | 'right';
  verticalAlignment: 'top' | 'middle' | 'bottom';
  multiline: boolean;
}

export class CertificateDatabase extends Dexie {
  certificates!: Table<Certificate>;

  constructor() {
    super('CertificateDB');
    this.version(1).stores({
      certificates: '++id, name, modifiedAt',
    });
  }
}

export const db = new CertificateDatabase();
