import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { api } from '../api';

export default function Inscription() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('client');
  const [form, setForm] = useState({
    prenom: '', nom: '', email: '', mot_de_passe: '',
    telephone: '', quartier: '', metier: '', bio: '',
  });
  const [metiers, setMetiers] = useState([]);
  const [quartiers, setQuartiers] = useState([]);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.metiers().then(setMetiers).catch(() => {});
    api.quartiers().then(setQuartiers).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setOk(''); setLoading(true);
    try {
      const user = await register({ ...form, role });
      setOk('Inscription réussie ! Redirection…');
      setTimeout(() => {
        if (user.role === 'artisan') navigate('/espace-artisan');
        else navigate('/recherche');
      }, 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 620 }}>
      <div className="card">
        <h1 className="page-title">Créer un compte</h1>
        <p className="page-sub">Rejoignez la plateforme e-Artisan.</p>

        {error && <div className="alert alert-error">❌ {error}</div>}
        {ok && <div className="alert alert-success">✅ {ok}</div>}

        <div className="field">
          <label>Je suis…</label>
          <div className="row">
            <button type="button"
              className={`btn ${role === 'client' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setRole('client')}>Un client</button>
            <button type="button"
              className={`btn ${role === 'artisan' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setRole('artisan')}>Un artisan</button>
          </div>
        </div>

        <form onSubmit={submit}>
          <div className="row">
            <div className="field">
              <label>Prénom</label>
              <input value={form.prenom} onChange={set('prenom')} required />
            </div>
            <div className="field">
              <label>Nom</label>
              <input value={form.nom} onChange={set('nom')} required />
            </div>
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={set('email')} required />
          </div>
          <div className="row">
            <div className="field">
              <label>Mot de passe</label>
              <input type="password" value={form.mot_de_passe} onChange={set('mot_de_passe')}
                     minLength={6} required />
            </div>
            <div className="field">
              <label>Téléphone</label>
              <input value={form.telephone} onChange={set('telephone')} placeholder="77 123 45 67" />
            </div>
          </div>
          <div className="field">
            <label>Quartier</label>
            <select value={form.quartier} onChange={set('quartier')}>
              <option value="">— Sélectionner —</option>
              {quartiers.map((q) => <option key={q.id} value={q.nom}>{q.nom}</option>)}
            </select>
          </div>

          {role === 'artisan' && (
            <>
              <div className="field">
                <label>Métier</label>
                <select value={form.metier} onChange={set('metier')} required>
                  <option value="">— Sélectionner —</option>
                  {metiers.map((m) => <option key={m.id} value={m.nom}>{m.nom}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Présentation (bio)</label>
                <textarea value={form.bio} onChange={set('bio')}
                          placeholder="Décrivez votre expérience et vos services…" />
              </div>
              <div className="alert alert-info">
                ℹ️ Votre profil d'artisan sera vérifié par un administrateur avant d'être visible.
              </div>
            </>
          )}

          <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Création…' : "S'inscrire"}
          </button>
        </form>

        <p className="muted center" style={{ marginTop: 16, fontSize: '.9rem' }}>
          Déjà inscrit ? <Link to="/connexion">Connectez-vous</Link>
        </p>
      </div>
    </div>
  );
}
