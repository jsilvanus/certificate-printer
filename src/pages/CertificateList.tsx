import React from 'react';
import { useCertificates } from '../hooks/useCertificates';
import './CertificateList.css';

interface CertificateListProps {
  onCreateNew: () => void;
  onEdit: (id: number) => void;
  onUse: (id: number) => void;
}

export const CertificateList: React.FC<CertificateListProps> = ({
  onCreateNew,
  onEdit,
  onUse,
}) => {
  const { certificates, loading, error, deleteCertificate } = useCertificates();

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this certificate?')) {
      try {
        await deleteCertificate(id);
      } catch (err) {
        alert('Failed to delete certificate');
      }
    }
  };

  if (loading) {
    return <div className="certificate-list loading">Loading certificates...</div>;
  }

  if (error) {
    return <div className="certificate-list error">Error: {error}</div>;
  }

  return (
    <div className="certificate-list">
      <div className="certificate-list-header">
        <h1>Certificates</h1>
        <button className="btn btn-primary" onClick={onCreateNew}>
          + Create Certificate
        </button>
      </div>

      {certificates.length === 0 ? (
        <div className="certificate-list-empty">
          <p>No certificates yet. Create one to get started.</p>
        </div>
      ) : (
        <div className="certificate-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Pages</th>
                <th>Fields</th>
                <th>Last Modified</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {certificates.map((cert) => (
                <tr key={cert.id}>
                  <td className="cert-name">
                    <strong>{cert.name}</strong>
                    {cert.description && <p className="desc">{cert.description}</p>}
                  </td>
                  <td>{cert.pageCount}</td>
                  <td>{cert.fieldCount}</td>
                  <td className="date">
                    {new Date(cert.modifiedAt).toLocaleDateString()}
                  </td>
                  <td className="actions">
                    <button 
                      className="btn btn-small btn-secondary"
                      onClick={() => onUse(cert.id!)}
                      title="Generate a certificate from this template"
                    >
                      Use
                    </button>
                    <button 
                      className="btn btn-small btn-secondary"
                      onClick={() => onEdit(cert.id!)}
                      title="Edit this certificate"
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-small btn-danger"
                      onClick={() => handleDelete(cert.id!)}
                      title="Delete this certificate"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
