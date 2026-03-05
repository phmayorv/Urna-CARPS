import { useState } from 'react';
import Header from './components/Header';
import VotingScreen from './components/VotingScreen';
import AdminPanel from './components/AdminPanel';
import './App.css';

type Screen = 'vote' | 'admin';

const ADMIN_PASSWORD = 'carps@admin';

export default function App() {
  const [screen, setScreen] = useState<Screen>('vote');
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [pendingScreen, setPendingScreen] = useState<Screen | null>(null);

  function requestNavigation(target: Screen) {
    if (target === 'admin' && !adminUnlocked) {
      setPendingScreen(target);
      setShowPasswordModal(true);
      return;
    }
    setScreen(target);
  }

  function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setAdminUnlocked(true);
      setShowPasswordModal(false);
      setPasswordInput('');
      setPasswordError('');
      setScreen(pendingScreen ?? 'admin');
      setPendingScreen(null);
    } else {
      setPasswordError('Senha incorreta. Tente novamente.');
    }
  }

  function handlePasswordCancel() {
    setShowPasswordModal(false);
    setPasswordInput('');
    setPasswordError('');
    setPendingScreen(null);
  }

  function handleLogout() {
    setAdminUnlocked(false);
    setScreen('vote');
  }

  return (
    <div className="app-wrapper">
      <Header />

      {/* Navegação */}
      <nav className="app-nav">
        <button
          className={`nav-btn ${screen === 'vote' ? 'nav-active' : ''}`}
          onClick={() => setScreen('vote')}
        >
          🗳️ Votação
        </button>
        <button
          className={`nav-btn ${screen === 'admin' ? 'nav-active' : ''}`}
          onClick={() => requestNavigation('admin')}
        >
          ⚙️ Administrador
        </button>
        {adminUnlocked && (
          <button className="nav-btn nav-logout" onClick={handleLogout}>
            🔒 Sair
          </button>
        )}
      </nav>

      {/* Conteúdo principal */}
      <main className="app-main">
        {screen === 'vote' && <VotingScreen />}
        {screen === 'admin' && <AdminPanel />}
      </main>

      {/* Modal de senha */}
      {showPasswordModal && (
        <div className="modal-overlay">
          <div className="modal password-modal">
            <h2 className="modal-title">🔐 Área Restrita</h2>
            <p>Digite a senha de administrador para continuar.</p>
            <form onSubmit={handlePasswordSubmit}>
              <input
                className="form-input"
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Senha"
                autoFocus
              />
              {passwordError && <p className="error-msg">{passwordError}</p>}
              <div className="form-actions">
                <button type="submit" className="btn-primary">Entrar</button>
                <button type="button" className="btn-danger" onClick={handlePasswordCancel}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="app-footer">
        <span>Sistema de Votação CARPS &copy; {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
