import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import Stars from '../components/Stars';

export default function ProfilArtisan() {
  const { id } = useParams();
  const { user } = useAuth();
  const [artisan, setArtisan] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.artisan(id).then(setArtisan).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;
  if (!artisan) return <div className="container">Chargement…</div>;

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <div className="card">
        <div className="flex-between">
          <div>
            <h1 className="page-title" style={{ marginBottom: 2 }}>
              {artisan.prenom} {artisan.nom}
            </h1>
            <p className="muted" style={{ margin: 0 }}>
              <span className="tag-metier">{artisan.metier}</span>
              &nbsp; · &nbsp; 📍 {artisan.quartier || 'Dakar'}
            </p>
          </div>
          <div className="center">
            <Stars note={artisan.note_moyenne} />
            <div className="muted" style={{ fontSize: '.85rem' }}>
              {Number(artisan.note_moyenne).toFixed(1)}/5 · {artisan.nb_avis} avis
            </div>
          </div>
        </div>

        {artisan.bio && <p style={{ marginTop: 16 }}>{artisan.bio}</p>}
        {artisan.telephone && <p className="muted">📞 {artisan.telephone}</p>}

        {(!user || user.role === 'client') && (
          <Link to={`/demande/${artisan.id}`} className="btn btn-gold" style={{ marginTop: 8 }}>
            📤 Faire une demande de service
          </Link>
        )}
      </div>

      <h2 className="section-title" style={{ marginTop: 28 }}>
        Avis des clients ({artisan.avis?.length || 0})
      </h2>
      {(!artisan.avis || artisan.avis.length === 0) ? (
        <div className="card muted">Aucun avis pour le moment.</div>
      ) : (
        <div className="grid" style={{ gap: 12 }}>
          {artisan.avis.map((av) => (
            <div className="card" key={av.id}>
              <div className="flex-between">
                <strong>{av.client_prenom} {av.client_nom?.[0]}.</strong>
                <Stars note={av.note} />
              </div>
              {av.commentaire && <p style={{ margin: '8px 0 0' }}>{av.commentaire}</p>}
              <p className="muted" style={{ fontSize: '.8rem', margin: '6px 0 0' }}>
                {new Date(av.cree_le).toLocaleDateString('fr-FR')}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
