import { useState, useEffect } from 'react';
import type { Candidate, Grade } from '../types';
import {
  getCandidates,
  addCandidate,
  updateCandidate,
  deleteCandidate,
  resetAllVotes,
} from '../utils/storage';
import { PHOTO_PLACEHOLDER } from '../utils/placeholder';
import CandidateForm from './CandidateForm';
import ResultsScreen from './ResultsScreen';

const GRADES: Grade[] = ['8º ano', '9º ano', '1ª série', '2ª série'];

type AdminTab = 'candidates' | 'results';

export default function AdminPanel() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Candidate | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<AdminTab>('candidates');
  const [showResetModal, setShowResetModal] = useState(false);

  function handleResetVotes() {
    resetAllVotes();
    reload();
    setShowResetModal(false);
  }

  function reload() {
    setCandidates(getCandidates());
  }

  useEffect(() => {
    reload();
  }, []);

  function handleSave(candidate: Candidate) {
    if (editing) {
      updateCandidate(candidate);
    } else {
      addCandidate(candidate);
    }
    setShowForm(false);
    setEditing(undefined);
    reload();
  }

  function handleEdit(c: Candidate) {
    setEditing(c);
    setShowForm(true);
  }

  function handleDelete(c: Candidate) {
    if (!window.confirm(`Excluir o candidato "${c.name}"?`)) return;
    deleteCandidate(c.id);
    reload();
  }

  function handleCancel() {
    setShowForm(false);
    setEditing(undefined);
  }

  function handleAdd() {
    setEditing(undefined);
    setShowForm(true);
  }

  return (
    <div className="admin-panel">
      <h2 className="admin-title">Painel Administrativo</h2>

      {/* Modal de confirmação de reset */}
      {showResetModal && (
        <div className="modal-overlay">
          <div className="modal reset-modal">
            <div className="reset-modal-icon">⚠️</div>
            <h2 className="modal-title">Zerar todos os votos?</h2>
            <p className="reset-modal-desc">
              Esta ação irá apagar <strong>todos os votos</strong> dos candidatos,
              incluindo votos em branco e nulos.<br />
              <strong>Não é possível desfazer esta operação.</strong>
            </p>
            <div className="reset-modal-actions">
              <button className="btn-danger" onClick={handleResetVotes}>
                Confirmar
              </button>
              <button className="btn-secondary" onClick={() => setShowResetModal(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Abas internas */}
      <div className="admin-tabs">
        <button
          className={`admin-tab-btn ${activeTab === 'candidates' ? 'admin-tab-active' : ''}`}
          onClick={() => setActiveTab('candidates')}
        >
          👤 Candidatos
        </button>
        <button
          className={`admin-tab-btn ${activeTab === 'results' ? 'admin-tab-active' : ''}`}
          onClick={() => setActiveTab('results')}
        >
          📊 Resultados
        </button>
      </div>

      {/* ABA: Candidatos */}
      {activeTab === 'candidates' && (
        <>
          <div className="admin-header-row">
            <button
              className="btn-reset-votes"
              onClick={() => setShowResetModal(true)}
            >
              🗑️ Zerar Votos
            </button>
            <button className="btn-primary" onClick={handleAdd}>
              + Adicionar Candidato
            </button>
          </div>

          {showForm && (
            <CandidateForm
              existing={editing}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          )}

          {GRADES.map((grade) => {
            const list = candidates.filter((c) => c.grade === grade);
            if (list.length === 0) return null;
            return (
              <div key={grade} className="admin-grade-section">
                <h3 className="admin-grade-title">{grade}</h3>
                <div className="admin-table">
                  <div className="admin-row admin-row-header">
                    <span>Foto</span>
                    <span>Nº</span>
                    <span>Nome</span>
                    <span>Série</span>
                    <span>Votos</span>
                    <span>Ações</span>
                  </div>
                  {list.map((c) => (
                    <div key={c.id} className="admin-row">
                      <span className="admin-photo">
                        <img src={c.photo || PHOTO_PLACEHOLDER} alt={c.name} />
                      </span>
                      <span className="admin-number">{c.number}</span>
                      <span className="admin-name">{c.name}</span>
                      <span>{c.grade}</span>
                      <span>{c.votes}</span>
                      <span className="admin-actions">
                        <button className="btn-edit" onClick={() => handleEdit(c)}>✏️ Editar</button>
                        <button className="btn-danger-sm" onClick={() => handleDelete(c)}>🗑️ Excluir</button>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {candidates.length === 0 && (
            <div className="empty-admin">
              <p>Nenhum candidato cadastrado.</p>
              <p>Clique em <strong>"+ Adicionar Candidato"</strong> para começar.</p>
            </div>
          )}
        </>
      )}

      {/* ABA: Resultados */}
      {activeTab === 'results' && <ResultsScreen />}
    </div>
  );
}
