import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';

const LABELS = {
  en_attente: 'En attente', acceptee: 'Acceptée', refusee: 'Refusée', terminee: 'Terminée',
};

export default function EspaceArtisan() {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState('demandes');
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [profil, setProfil] = useState({ metier: '', bio: '', telephone: '', quartier: '' });
  const [metiers, setMetiers] = useState([]);

  const chargerDemandes = () => {
    setLoading(true);
    api.demandesRecues().then(setDemandes).finally(() => setLoading(false));
  };

  useEffect(() => {
    chargerDemandes();
    api.metiers().then(setMetiers).catch(() => {});
    api.me().then((m) => setProfil({
      metier: m.metier || '', bio: m.bio || '',
      telephone: m.telephone || '', quartier: m.quartier || '',
    })).catch(() => {});
  }, []);

  const repondre = async (id, action) => {
    try {
      const res = await api.repondreDemande(id, action);
      setMsg(res.message); chargerDemandes();
    } catch (e) { setMsg(e.message); }
  };

  const sauverProfil = async (e) => {
    e.preventDefault();
    try {
      await api.updateProfil(profil);
      setMsg('Profil mis à jour avec succès.');
      const m = await api.me();
      setUser({ ...user, prenom: m.prenom, nom: m.nom });
    } catch (e) { setMsg(e.message); }
  };

  return (
    <div className="container">
      <h1 className="page-title">Espace artisan</h1>
      <p className="page-sub">Bonjour {user?.prenom}, gérez vos demandes et votre profil.</p>

      {msg && <div className="alert alert-info">{msg}</div>}

      <div className="row" style={{ marginBottom: 20, maxWidth: 360 }}>
        <button className={`btn ${tab === 'demandes' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setTab('demandes')}>Demandes reçues</button>
        <button className={`btn ${tab === 'profil' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setTab('profil')}>Mon profil</button>
      </div>

      {tab === 'demandes' && (
        loading ? <p className="muted">Chargement…</p> :
        demandes.length === 0 ? <div className="card muted center">Aucune demande reçue.</div> :
        <div className="grid" style={{ gap: 14 }}>
          {demandes.map((d) => (
            <div className="card" key={d.id}>
              <div className="flex-between">
                <strong>{d.service}</strong>
                <span className={`badge badge-${d.statut}`}>{LABELS[d.statut]}</span>
              </div>
              <p className="muted" style={{ margin: '4px 0' }}>
                Client : {d.client_prenom} {d.client_nom}
                {d.client_tel && ` · 📞 ${d.client_tel}`}
              </p>
              {d.description && <p style={{ margin: '6px 0' }}>{d.description}</p>}
              <p className="muted" style={{ fontSize: '.85rem' }}>
                {d.date_souhaitee && `📅 ${d.date_souhaitee} `}
                {d.creneau && `· ${d.creneau} `}
                {d.adresse && `· 📍 ${d.adresse}`}
              </p>
              {d.statut === 'en_attente' && (
                <div className="row" style={{ marginTop: 8, maxWidth: 280 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => repondre(d.id, 'accepter')}>
                    ✓ Accepter
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => repondre(d.id, 'refuser')}>
                    ✗ Refuser
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'profil' && (
        <form className="card" onSubmit={sauverProfil} style={{ maxWidth: 560 }}>
          <div className="field">
            <label>Métier</label>
            <select value={profil.metier} onChange={(e) => setProfil({ ...profil, metier: e.target.value })}>
              {metiers.map((m) => <option key={m.id} value={m.nom}>{m.nom}</option>)}
            </select>
          </div>
          <div className="row">
            <div className="field">
              <label>Téléphone</label>
              <input value={profil.telephone}
                     onChange={(e) => setProfil({ ...profil, telephone: e.target.value })} />
            </div>
            <div className="field">
              <label>Quartier</label>
              <input value={profil.quartier}
                     onChange={(e) => setProfil({ ...profil, quartier: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label>Présentation (bio)</label>
            <textarea value={profil.bio}
                      onChange={(e) => setProfil({ ...profil, bio: e.target.value })} />
          </div>
          <button className="btn btn-primary">Enregistrer</button>
        </form>
      )}
    </div>
  );
}
