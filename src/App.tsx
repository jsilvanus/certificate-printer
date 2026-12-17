import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import CertificateList from './pages/CertificateList';
import CreateCertificate from './pages/CreateCertificate';
import CertificateEditor from './pages/CertificateEditor';
import UseCertificate from './pages/UseCertificate';
import './App.css';

function AppContent() {
  const navigate = useNavigate();

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-content">
          <h1 className="app-title">Certificate Printer</h1>
          <nav className="app-nav">
            <button 
              className="nav-link"
              onClick={() => navigate('/')}
            >
              Certificates
            </button>
          </nav>
        </div>
      </header>

      <main className="app-content">
        <Routes>
          <Route path="/" element={<CertificateList onNavigate={navigate} />} />
          <Route path="/create" element={<CreateCertificate onNavigate={navigate} />} />
          <Route path="/edit/:id" element={<CertificateEditor />} />
          <Route path="/use/:id" element={<UseCertificate />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <p>All PDF processing and data remain on your computer. No data is transmitted to any server.</p>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
