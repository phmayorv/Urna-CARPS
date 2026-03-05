import { useMemo } from 'react';
import { getCandidates, getBlankVotes, getNullVotes } from '../utils/storage';
import { PHOTO_PLACEHOLDER } from '../utils/placeholder';
import type { Grade } from '../types';

const GRADES: Grade[] = ['8º ano', '9º ano', '1ª série', '2ª série'];

export default function ResultsScreen() {
  const candidates = useMemo(() => getCandidates(), []);
  const blankVotes = useMemo(() => getBlankVotes(), []);
  const nullVotes  = useMemo(() => getNullVotes(),  []);
  const totalSpecial = blankVotes + nullVotes;

  return (
    <div className="results-screen">
      <h2 className="results-title">Resultados da Eleição</h2>
      {GRADES.map((grade) => {
        const gradeList = candidates
          .filter((c) => c.grade === grade)
          .sort((a, b) => b.votes - a.votes);

        if (gradeList.length === 0) return null;

        const maxVotes = gradeList[0].votes;
        const winners = gradeList.filter((c) => c.votes === maxVotes && maxVotes > 0);

        const totalVotes = gradeList.reduce((sum, c) => sum + c.votes, 0);

        return (
          <div key={grade} className="grade-results">
            <h3 className="grade-title">{grade}</h3>

            {/* Vencedor(es) */}
            {winners.length > 0 && (
              <div className={`winner-banner ${winners.length > 1 ? 'tie' : ''}`}>
                {winners.length === 1 ? (
                  <>🏆 Vencedor: <strong>{winners[0].name}</strong> — {winners[0].votes} voto{winners[0].votes !== 1 ? 's' : ''}</>
                ) : (
                  <>
                    🤝 Empate:{' '}
                    {winners.map((w, i) => (
                      <span key={w.id}>
                        {i > 0 ? ', ' : ''}
                        <strong>{w.name}</strong>
                      </span>
                    ))}
                    {' '}— {maxVotes} voto{maxVotes !== 1 ? 's' : ''} cada
                  </>
                )}
              </div>
            )}

            {/* Tabela */}
            <div className="results-table">
              <div className="results-row results-header">
                <span>Foto</span>
                <span>Nº</span>
                <span>Nome</span>
                <span>Votos</span>
                <span>%</span>
              </div>
              {gradeList.map((c, idx) => {
                const pct = totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : '0.0';
                const isWinner = c.votes === maxVotes && maxVotes > 0;
                return (
                  <div key={c.id} className={`results-row ${isWinner ? 'row-winner' : ''}`}>
                    <span className="res-photo">
                      <img src={c.photo || PHOTO_PLACEHOLDER} alt={c.name} />
                    </span>
                    <span className="res-number">{c.number}</span>
                    <span className="res-name">
                      <span className="rank-badge">#{idx + 1}</span> {c.name}
                    </span>
                    <span className="res-votes">{c.votes}</span>
                    <span className="res-pct">
                      <div className="pct-bar-wrap">
                        <div className="pct-bar" style={{ width: `${pct}%` }} />
                        <span>{pct}%</span>
                      </div>
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="total-votes">Total de votos nesta série: <strong>{totalVotes}</strong></p>
          </div>
        );
      })}

      {candidates.length === 0 && (
        <p className="empty-results">Nenhum candidato cadastrado ainda.</p>
      )}

      {/* Totais de votos brancos e nulos */}
      <div className="special-votes-box">
        <h3 className="special-votes-title">Votos Especiais</h3>
        <div className="special-votes-grid">
          <div className="special-vote-item blank">
            <span className="special-label">Votos em Branco</span>
            <span className="special-count">{blankVotes}</span>
          </div>
          <div className="special-vote-item null">
            <span className="special-label">Votos Nulos</span>
            <span className="special-count">{nullVotes}</span>
          </div>
          <div className="special-vote-item total">
            <span className="special-label">Total Brancos + Nulos</span>
            <span className="special-count">{totalSpecial}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
