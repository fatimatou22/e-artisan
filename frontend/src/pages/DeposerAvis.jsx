import { useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

// UC-03 : Déposer une note et un avis.
const NIVEAUX = ['', 'Très mauvais', 'Mauvais', 'Correct', 'Bien', 'Excellent'];

export default function DeposerAvis() {
  const { artisanId } = useParams();
  const [sp] = useSearchParams();
  const navigate = useNavigate();

  const nom = sp.get('nom') || 'cet artisan';
  const metier = sp.get('metier') || '';
  const service = sp.get('service') || '';
  const demandeId = sp.get('demande');

  const [note, setNote] = useState(0);
  const [hover, setHover] = useState(0);
  const [commentaire, setCommentaire] = useState('');
  const [crit, setCrit] = useState({ ponctualite: 80, qualite: 80, communication: 80, rapport_qualite: 80 });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setOk('');
    // Scénario alternatif : soumis sans note.
    if (note < 1) {
      setError('Veuillez attribuer une note avant de soumettre.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.deposerAvis({
        artisan_id: Number(artisanId),
        demande_id: demandeId ? Number(demandeId) : null,
        note, commentaire, ...crit,
      });
      setOk(`Avis publié ! Nouvelle note de ${nom} : ${res.note_moyenne}/5`);
      setTimeout(() => navigate('/mes-demandes'), 1300);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 600 }}>
      <h1 className="page-title">⭐ Partagez votre expérience</h1>
      <p className="page-sub">Évaluer {nom}{metier && ` · ${metier}`}{service && ` — ${service}`}</p>

      {error && <div className="alert alert-error">❌ {error}</div>}
      {ok && <div className="alert alert-success">✅ {ok}</div>}

      <form className="card" onSubmit={submit}>
        <div className="field center">
          <label>Note</label>
          <div style={{ fontSize: '2.4rem', cursor: 'pointer' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i}
                    onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)}
                    onClick={() => setNote(i)}
                    style={{ color: (hover || note) >= i ? '#d8a52c' : '#d6dbe5' }}>★</span>
            ))}
          </div>
          <div className="muted">{note ? `${note}/5 — ${NIVEAUX[note]}` : 'Cliquez sur les étoiles'}</div>
        </div>

        <div className="grid grid-2">
          {[
            ['ponctualite', 'Ponctualité'],
            ['qualite', 'Qualité'],
            ['communication', 'Communication'],
            ['rapport_qualite', 'Rapport qualité/prix'],
          ].map(([k, lbl]) => (
            <div className="field" key={k}>
              <label>{lbl} — {crit[k]}%</label>
              <input type="range" min="0" max="100" step="10" value={crit[k]}
                     onChange={(e) => setCrit({ ...crit, [k]: Number(e.target.value) })} />
            </div>
          ))}
        </div>

        <div className="field">
          <label>Commentaire (optionnel)</label>
          <textarea value={commentaire} onChange={(e) => setCommentaire(e.target.value)}
                    placeholder="Décrivez votre expérience avec cet artisan…" />
        </div>

        <button className="btn btn-gold" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Publication…' : '⭐ Publier mon évaluation'}
        </button>
      </form>
    </div>
  );
}
