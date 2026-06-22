import { useEffect, useState } from 'react';
import { api } from '../api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [enAttente, setEnAttente] = useState([]);
  const [tous, setTous] = useState([]);
  const [msg, setMsg] = useState('');

  const charger = () => {
    api.adminStats().then(setStats).catch(() => {});
    api.adminEnAttente().then(setEnAttente).catch(() => {});
    api.adminArtisans().then(setTous).catch(() => {});
  };
  useEffect(charger, []);

  const action = async (id, type) => {
    try {
      const res = type === 'valider' ? await api.adminValider(id) : await api.adminRejeter(id);
      setMsg(res.message); charger();
    } catch (e) { setMsg(e.message); }
  };

  return (
    <div className="container">
      <h1 className="page-title">Tableau de bord administrateur</h1>
      <p className="page-sub">Validation des profils et statistiques globales de la plateforme.</p>

      {msg && <div className="alert alert-info">{msg}</div>}

      {/* --- Statistiques (consulterStatistiques) --- */}
      {stats && (
        <div className="grid grid-3" style={{ marginBottom: 28 }}>
          <div className="card stat"><div className="num">{stats.clients}</div><div className="lbl">Clients</div></div>
          <div className="card stat"><div className="num">{stats.artisans_valides}</div><div className="lbl">Artisans validés</div></div>
          <div className="card stat"><div className="num">{stats.artisans_en_attente}</div><div className="lbl">En attente</div></div>
          <div className="card stat"><div className="num">{stats.demandes_total}</div><div className="lbl">Demandes</div></div>
          <div className="card stat"><div className="num">{stats.avis_total}</div><div className="lbl">Avis déposés</div></div>
          <div className="card stat"><div className="num">{stats.artisans_total}</div><div className="lbl">Artisans (total)</div></div>
        </div>
      )}

      {/* --- Profils à valider (validerProfil) --- */}
      <h2 className="section-title">Profils à valider ({enAttente.length})</h2>
      {enAttente.length === 0 ? (
        <div className="card muted">Aucun profil en attente.</div>
      ) : (
        <div className="grid grid-2">
          {enAttente.map((a) => (
            <div className="card" key={a.id}>
              <div className="flex-between">
                <strong>{a.prenom} {a.nom}</strong>
                <span className="tag-metier">{a.metier}</span>
              </div>
              <p className="muted" style={{ margin: '4px 0' }}>
                📍 {a.quartier || 'Dakar'} · ✉️ {a.email}
              </p>
              {a.bio && <p style={{ fontSize: '.9rem' }}>{a.bio}</p>}
              <div className="row" style={{ maxWidth: 280, marginTop: 6 }}>
                <button className="btn btn-primary btn-sm" onClick={() => action(a.id, 'valider')}>
                  ✓ Valider
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => action(a.id, 'rejeter')}>
                  ✗ Rejeter
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- Tous les artisans --- */}
      <h2 className="section-title" style={{ marginTop: 30 }}>Tous les artisans</h2>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f1f4fa', textAlign: 'left' }}>
              <th style={{ padding: 12 }}>Nom</th>
              <th style={{ padding: 12 }}>Métier</th>
              <th style={{ padding: 12 }}>Quartier</th>
              <th style={{ padding: 12 }}>Note</th>
              <th style={{ padding: 12 }}>Statut</th>
            </tr>
          </thead>
          <tbody>
            {tous.map((a) => (
              <tr key={a.id} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: 12 }}>{a.prenom} {a.nom}</td>
                <td style={{ padding: 12 }}>{a.metier}</td>
                <td style={{ padding: 12 }}>{a.quartier || '—'}</td>
                <td style={{ padding: 12 }}>{Number(a.note_moyenne).toFixed(1)} ({a.nb_avis})</td>
                <td style={{ padding: 12 }}>
                  <span className={`badge badge-${a.statut}`}>{a.statut}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
