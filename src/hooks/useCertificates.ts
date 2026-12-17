import { useState, useCallback, useEffect } from 'react';
import { db, type Certificate } from '../db/database';

export const useCertificates = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCertificates = useCallback(async () => {
    try {
      const certs = await db.certificates.toArray();
      setCertificates(certs);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load certificates');
    }
  }, []);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true);
    loadCertificates().finally(() => setLoading(false));
  }, [loadCertificates]);

  const createCertificate = useCallback(
    async (name: string, description: string, pdfFiles: ArrayBuffer[]) => {
      try {
        const newCert: Certificate = {
          name,
          description,
          pdfFiles,
          pageCount: pdfFiles.length,
          fieldCount: 0,
          createdAt: new Date(),
          modifiedAt: new Date(),
          pages: pdfFiles.map((_, idx) => ({
            pageIndex: idx,
            rotation: 0,
          })),
          fields: [],
        };

        const id = await db.certificates.add(newCert);
        await loadCertificates();
        return id;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create certificate';
        setError(message);
        throw err;
      }
    },
    [loadCertificates]
  );

  const deleteCertificate = useCallback(
    async (id: number) => {
      try {
        await db.certificates.delete(id);
        await loadCertificates();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete certificate';
        setError(message);
        throw err;
      }
    },
    [loadCertificates]
  );

  const updateCertificate = useCallback(
    async (id: number, updates: Partial<Certificate>) => {
      try {
        await db.certificates.update(id, {
          ...updates,
          modifiedAt: new Date(),
        });
        await loadCertificates();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update certificate';
        setError(message);
        throw err;
      }
    },
    [loadCertificates]
  );

  const getCertificate = useCallback(async (id: number) => {
    try {
      return await db.certificates.get(id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get certificate';
      setError(message);
      throw err;
    }
  }, []);

  return {
    certificates,
    loading,
    error,
    createCertificate,
    deleteCertificate,
    updateCertificate,
    getCertificate,
    reload: loadCertificates,
  };
};
