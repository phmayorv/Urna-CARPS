import { useState, useRef } from 'react';
import type { ChangeEvent } from 'react';
import type { Candidate, Grade } from '../types';
import { generateId } from '../utils/storage';

const GRADES: Grade[] = ['8º ano', '9º ano', '1ª série', '2ª série'];

interface Props {
  existing?: Candidate;
  onSave: (candidate: Candidate) => void;
  onCancel: () => void;
}

export default function CandidateForm({ existing, onSave, onCancel }: Props) {
  const [name, setName] = useState(existing?.name ?? '');
  const [grade, setGrade] = useState<Grade>(existing?.grade ?? '8º ano');
  const [number, setNumber] = useState(existing?.number ?? '');
  const [photo, setPhoto] = useState<string>(existing?.photo ?? '');
  const [photoName, setPhotoName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { alert('Informe o nome do candidato.'); return; }
    if (!number.trim()) { alert('Informe o número de candidatura.'); return; }

    const candidate: Candidate = {
      id: existing?.id ?? generateId(),
      name: name.trim(),
      grade,
      number: number.trim(),
      photo,
      votes: existing?.votes ?? 0,
    };
    onSave(candidate);
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2 className="modal-title">{existing ? 'Editar Candidato' : 'Adicionar Candidato'}</h2>
        <form onSubmit={handleSubmit} className="candidate-form">

          <label className="form-label">Nome do Candidato</label>
          <input
            className="form-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome completo"
          />

          <label className="form-label">Série / Ano</label>
          <select
            className="form-input"
            value={grade}
            onChange={(e) => setGrade(e.target.value as Grade)}
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          <label className="form-label">Número de Candidatura</label>
          <input
            className="form-input"
            type="text"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="Ex: 01"
            maxLength={4}
          />

          <label className="form-label">Foto do Candidato <span className="optional-tag">(opcional)</span></label>
          <div className="file-upload-row">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              📁 Escolher Foto
            </button>
            <span className="file-name-display">
              {photoName || (existing?.photo ? 'Foto já cadastrada' : 'Nenhum arquivo selecionado')}
            </span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />

          {photo && (
            <div className="photo-preview">
              <img src={photo} alt="Preview" />
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn-primary">Salvar</button>
            <button type="button" className="btn-danger" onClick={onCancel}>Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
