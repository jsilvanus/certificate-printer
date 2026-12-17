import { useState } from 'react';
import { CertificateList } from './pages/CertificateList';
import { CreateCertificate } from './pages/CreateCertificate';
import './App.css';

type AppPage = 'list' | 'create' | 'edit' | 'use';

export function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('list');

  const handleCreateNew = () => {
    setCurrentPage('create');
  };

  const handleCreateComplete = () => {
    setCurrentPage('list');
  };

  const handleEdit = (id: number) => {
    // Will be implemented in Milestone 2
    console.log('Edit:', id);
  };

  const handleUse = (id: number) => {
    // Will be implemented in Milestone 3
    console.log('Use:', id);
  };

  const handleBackToList = () => {
    setCurrentPage('list');
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-content">
          <h1 className="app-title">Certificate Printer</h1>
          <nav className="app-nav">
            <button 
              className={`nav-link ${currentPage === 'list' ? 'active' : ''}`}
              onClick={handleBackToList}
            >
              Certificates
            </button>
          </nav>
        </div>
      </header>

      <main className="app-content">
        {currentPage === 'list' && (
          <CertificateList
            onCreateNew={handleCreateNew}
            onEdit={handleEdit}
            onUse={handleUse}
          />
        )}
        {currentPage === 'create' && (
          <CreateCertificate
            onComplete={handleCreateComplete}
            onCancel={handleBackToList}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>All PDF processing and data remain on your computer. No data is transmitted to any server.</p>
      </footer>
    </div>
  );
}

export default App;
