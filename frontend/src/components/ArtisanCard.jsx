import { Link } from 'react-router-dom';
import Stars from './Stars';

export default function ArtisanCard({ a }) {
  return (
    <div className="card">
      <div className="flex-between">
        <h3 style={{ margin: 0 }}>{a.prenom} {a.nom}</h3>
        <span className="tag-metier">{a.metier}</span>
      </div>
      <p className="muted" style={{ margin: '6px 0' }}>📍 {a.quartier || 'Dakar'}</p>
      <div style={{ margin: '8px 0' }}>
        <Stars note={a.note_moyenne} showValue />
        <span className="muted" style={{ fontSize: '.85rem', marginLeft: 8 }}>
          · {a.nb_avis} avis
        </span>
      </div>
      {a.bio && <p style={{ fontSize: '.9rem', color: '#444' }}>{a.bio}</p>}
      <Link to={`/artisan/${a.id}`} className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
        Voir le profil
      </Link>
    </div>
  );
}
