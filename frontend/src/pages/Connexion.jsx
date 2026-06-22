import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth';

// UC-01 : S'authentifier.
export default function Connexion() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, mdp);
      // Redirection vers l'espace personnel selon le rôle.
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'artisan') navigate('/espace-artisan');
      else navigate('/recherche');
    } catch (err) {
      setError(err.message); // Scénario alternatif : identifiants incorrects.
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 460 }}>
      <div className="card">
        <h1 className="page-title">🔑 Bienvenue sur e-Artisan</h1>
        <p className="page-sub">Connectez-vous à votre espace personnel.</p>

        {error && <div className="alert alert-error">❌ {error}</div>}

        <form onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                   placeholder="fatima.pouye@gmail.com" required />
          </div>
          <div className="field">
            <label>Mot de passe</label>
            <input type="password" value={mdp} onChange={(e) => setMdp(e.target.value)}
                   placeholder="••••••••" required />
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Connexion…' : '🔐 Se connecter'}
          </button>
        </form>

        <p className="muted center" style={{ marginTop: 16, fontSize: '.9rem' }}>
          Pas encore de compte ? <Link to="/inscription">Inscrivez-vous</Link>
        </p>
        <div className="alert alert-info" style={{ marginTop: 14, fontSize: '.82rem' }}>
          Comptes de démo (mot de passe <b>passer123</b>) :<br />
          admin@e-artisan.sn · fatima.pouye@gmail.com · moussa.diallo@e-artisan.sn
        </div>
      </div>
    </div>
  );
}
