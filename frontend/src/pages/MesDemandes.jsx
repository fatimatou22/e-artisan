import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const LABELS = {
  en_attente: 'En attente', acceptee: 'Acceptée', refusee: 'Refusée', terminee: 'Terminée',
};

export default function MesDemandes() {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const charger = () => {
    setLoading(true);
    api.mesDemandes().then(setDemandes).finally(() => setLoading(false));
  };
  useEffect(charger, []);

  const terminer = async (id) => {
    try {
      await api.terminerDemande(id);
      setMsg('Service marqué comme terminé. Vous pouvez maintenant déposer un avis.');
      charger();
    } catch (e) { setMsg(e.message); }
  };

  if (loading) return <div className="container">Chargement…</div>;

  return (
    <div className="container">
      <h1 className="page-title">Mes demandes</h1>
      <p className="page-sub">Suivez l'état de vos demandes de service.</p>

      {msg && <div className="alert alert-info">{msg}</div>}

      {demandes.length === 0 ? (
        <div className="card muted center">
          Aucune demande pour l'instant. <Link to="/recherche">Trouvez un artisan</Link>.
        </div>
      ) : (
        <div className="grid" style={{ gap: 14 }}>
          {demandes.map((d) => (
            <div className="card" key={d.id}>
              <div className="flex-between">
                <div>
                  <strong>{d.service}</strong>
                  <p className="muted" style={{ margin: '2px 0' }}>
                    {d.artisan_prenom} {d.artisan_nom} · {d.metier}
                  </p>
                </div>
                <span className={`badge badge-${d.statut}`}>{LABELS[d.statut]}</span>
              </div>

              {d.description && <p style={{ margin: '6px 0' }}>{d.description}</p>}
              <p className="muted" style={{ fontSize: '.85rem' }}>
                {d.date_souhaitee && `📅 ${d.date_souhaitee} `}
                {d.creneau && `· ${d.creneau} `}
                {d.adresse && `· 📍 ${d.adresse}`}
              </p>

              <div className="row" style={{ marginTop: 8 }}>
                {d.statut === 'acceptee' && (
                  <button className="btn btn-outline btn-sm" onClick={() => terminer(d.id)}>
                    ✓ Marquer comme terminé
                  </button>
                )}
                {d.statut === 'terminee' && !Number(d.avis_depose) && (
                  <Link className="btn btn-gold btn-sm"
                        to={`/avis/${d.artisan_id}?demande=${d.id}&nom=${encodeURIComponent(d.artisan_prenom + ' ' + d.artisan_nom)}&metier=${encodeURIComponent(d.metier)}&service=${encodeURIComponent(d.service)}`}>
                    ⭐ Déposer un avis
                  </Link>
                )}
                {d.statut === 'terminee' && Number(d.avis_depose) === 1 && (
                  <span className="muted" style={{ fontSize: '.85rem' }}>✅ Avis déposé</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
