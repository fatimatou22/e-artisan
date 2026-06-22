import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import Stars from '../components/Stars';

// UC-02 : Faire une demande de service (<<include>> S'authentifier).
export default function FaireDemande() {
  const { artisanId } = useParams();
  const navigate = useNavigate();
  const [artisan, setArtisan] = useState(null);
  const [form, setForm] = useState({
    service: '', description: '', date_souhaitee: '', creneau: 'Matin (8h–12h)', adresse: '',
  });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.artisan(artisanId).then(setArtisan).catch((e) => setError(e.message));
  }, [artisanId]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setOk(''); setLoading(true);
    try {
      await api.creerDemande({ artisan_id: Number(artisanId), ...form });
      setOk(`Demande envoyée ! ${artisan.prenom} ${artisan.nom} a été notifié.`);
      setTimeout(() => navigate('/mes-demandes'), 1100);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!artisan) return <div className="container">{error || 'Chargement…'}</div>;

  return (
    <div className="container" style={{ maxWidth: 620 }}>
      <h1 className="page-title">Faire une demande</h1>
      <p className="page-sub">Décrivez votre besoin à l'artisan.</p>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="flex-between">
          <strong>{artisan.prenom} {artisan.nom} — {artisan.metier}</strong>
          <Stars note={artisan.note_moyenne} showValue />
        </div>
        <p className="muted" style={{ margin: '4px 0 0' }}>📍 {artisan.quartier || 'Dakar'}</p>
      </div>

      {error && <div className="alert alert-error">❌ {error}</div>}
      {ok && <div className="alert alert-success">✅ {ok}</div>}

      <form className="card" onSubmit={submit}>
        <div className="field">
          <label>Service souhaité</label>
          <input value={form.service} onChange={set('service')}
                 placeholder="Ex : Réparation fuite d'eau" required />
        </div>
        <div className="row">
          <div className="field">
            <label>Date souhaitée</label>
            <input type="date" value={form.date_souhaitee} onChange={set('date_souhaitee')} />
          </div>
          <div className="field">
            <label>Créneau</label>
            <select value={form.creneau} onChange={set('creneau')}>
              <option>Matin (8h–12h)</option>
              <option>Après-midi (14h–18h)</option>
              <option>Soirée (18h–21h)</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label>Adresse</label>
          <input value={form.adresse} onChange={set('adresse')}
                 placeholder="Rue 12, Médina, Dakar" />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea value={form.description} onChange={set('description')}
                    placeholder="Détaillez votre besoin…" />
        </div>
        <button className="btn btn-gold" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Envoi…' : '📤 Envoyer la demande'}
        </button>
      </form>
    </div>
  );
}
