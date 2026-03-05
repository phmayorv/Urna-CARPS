import { useState, useCallback } from 'react';
import { getCandidates, registerVote, addBlankVote, addNullVote } from '../utils/storage';
import { PHOTO_PLACEHOLDER } from '../utils/placeholder';
import type { Candidate } from '../types';

const confirmSoundUrl = new URL('../../som/confirmar.mp3', import.meta.url).href;

const MAX_DIGITS = 2;

type VoteState = 'typing' | 'found' | 'not-found' | 'confirmed' | 'blank' | 'null';

export default function VotingScreen() {
  const [digits, setDigits] = useState('');
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [voteState, setVoteState] = useState<VoteState>('typing');
  const [message, setMessage] = useState('');

  const playSound = useCallback(() => {
    const audio = new Audio(confirmSoundUrl);
    audio.play().catch(() => {});
  }, []);

  function handleDigit(d: string) {
    if (voteState === 'confirmed') return;
    const next = (digits + d).slice(0, MAX_DIGITS);
    setDigits(next);
    setMessage('');

    if (next.length === MAX_DIGITS) {
      const found = getCandidates().find((c) => c.number === next) ?? null;
      setCandidate(found);
      setVoteState(found ? 'found' : 'not-found');
    } else {
      setCandidate(null);
      setVoteState('typing');
    }
  }

  function handleCorrige() {
    setDigits('');
    setCandidate(null);
    setVoteState('typing');
    setMessage('');
  }

  function handleNulo() {
    if (voteState === 'confirmed' || voteState === 'blank' || voteState === 'null') return;
    const ok = window.confirm('Deseja confirmar o VOTO NULO?');
    if (!ok) return;
    addNullVote();
    setDigits('');
    setCandidate(null);
    setVoteState('null');
    setMessage('Voto nulo registrado!');
    playSound();
    resetAfterDelay();
  }

  function handleConfirma() {
    if (voteState === 'typing') return;

    if (voteState === 'not-found') {
      const ok = window.confirm('Número não encontrado. Deseja votar em BRANCO?');
      if (!ok) return;
      addBlankVote();
      setVoteState('blank');
      setMessage('Voto em branco registrado!');
      playSound();
      resetAfterDelay();
      return;
    }

    if (voteState === 'found' && candidate) {
      registerVote(candidate.number);
      setVoteState('confirmed');
      setMessage(`Voto confirmado para ${candidate.name}!`);
      playSound();
      resetAfterDelay();
    }
  }

  function resetAfterDelay() {
    setTimeout(() => {
      setDigits('');
      setCandidate(null);
      setVoteState('typing');
      setMessage('');
    }, 3000);
  }

  const isFinished = voteState === 'confirmed' || voteState === 'blank' || voteState === 'null';
  const digits_display = digits.padEnd(MAX_DIGITS, '_').split('');

  return (
    <div className="voting-screen">
      <div className="urna-body">
        {/* Tela principal */}
        <div className="urna-display">
          <div className="display-label">NÚMERO DO CANDIDATO</div>
          <div className="display-digits">
            {digits_display.map((d, i) => (
              <span key={i} className={`digit-box ${d !== '_' ? 'digit-filled' : ''}`}>{d}</span>
            ))}
          </div>

          {voteState === 'found' && candidate && (
            <div className="candidate-info">
              <div className="candidate-photo-box">
                <img src={candidate.photo || PHOTO_PLACEHOLDER} alt={candidate.name} />
              </div>
              <div className="candidate-details">
                <div className="candidate-name">{candidate.name}</div>
                <div className="candidate-grade">{candidate.grade}</div>
              </div>
            </div>
          )}

          {voteState === 'not-found' && (
            <div className="candidate-info not-found">
              <span>⚠ Número não encontrado</span>
            </div>
          )}

          {(voteState === 'confirmed' || voteState === 'blank' || voteState === 'null') && (
            <div className="vote-confirmed-msg">{message}</div>
          )}
        </div>

        {/* Teclado numérico */}
        <div className="urna-keypad">
          {['1','2','3','4','5','6','7','8','9','','0',''].map((k, i) => {
            if (k === '') return <div key={i} className="key-empty" />;
            return (
              <button
                key={i}
                className="key-btn"
                onClick={() => handleDigit(k)}
                disabled={isFinished}
              >
                {k}
              </button>
            );
          })}
        </div>

        {/* Botões de ação */}
        <div className="urna-actions">
          <button
            className="btn-corrige"
            onClick={handleCorrige}
            disabled={isFinished}
          >
            CORRIGE
          </button>
          <button
            className="btn-nulo"
            onClick={handleNulo}
            disabled={isFinished}
          >
            VOTO NULO
          </button>
          <button
            className="btn-confirma"
            onClick={handleConfirma}
            disabled={voteState === 'typing' || isFinished}
          >
            CONFIRMA
          </button>
        </div>
      </div>
    </div>
  );
}
