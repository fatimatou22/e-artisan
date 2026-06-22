import { useEffect, useState } from 'react';
import { api } from '../api';
import ArtisanCard from '../components/ArtisanCard';

// Besoin fonctionnel : rechercher un artisan par quartier et par métier.
export default function Recherche() {
  const [metiers, setMetiers] = useState([]);
  const [quartiers, setQuartiers] = useState([]);
  const [filtres, setFiltres] = useState({ metier: '', quartier: '', q: '' });
  const [resultats, setResultats] = useState([]);
  const [loading, setLoading] = useState(true);

  const charger = (params = {}) => {
    setLoading(true);
    api.searchArtisans(params)
      .then(setResultats)
      .catch(() => setResultats([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api.metiers().then(setMetiers).catch(() => {});
    api.quartiers().then(setQuartiers).catch(() => {});
    charger();
  }, []);

  const set = (k) => (e) => setFiltres({ ...filtres, [k]: e.target.value });
  const submit = (e) => { e.preventDefault(); charger(filtres); };

  return (
    <div className="container">
      <h1 className="page-title">Rechercher un artisan</h1>
      <p className="page-sub">Filtrez par métier et par quartier de Dakar.</p>

      <form className="card" onSubmit={submit} style={{ marginBottom: 22 }}>
        <div className="row">
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Métier</label>
            <select value={filtres.metier} onChange={set('metier')}>
              <option value="">Tous les métiers</option>
              {metiers.map((m) => <option key={m.id} value={m.nom}>{m.nom}</option>)}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Quartier</label>
            <select value={filtres.quartier} onChange={set('quartier')}>
              <option value="">Tous les quartiers</option>
              {quartiers.map((q) => <option key={q.id} value={q.nom}>{q.nom}</option>)}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Mot-clé</label>
            <input value={filtres.q} onChange={set('q')} placeholder="Nom, métier…" />
          </div>
          <div className="field" style={{ marginBottom: 0, display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-primary" style={{ width: '100%' }}>🔍 Rechercher</button>
          </div>
        </div>
      </form>

      {loading ? (
        <p className="muted">Chargement…</p>
      ) : resultats.length === 0 ? (
        <div className="card center muted">Aucun artisan ne correspond à votre recherche.</div>
      ) : (
        <>
          <p className="muted">{resultats.length} artisan(s) trouvé(s)</p>
          <div className="grid grid-3">
            {resultats.map((a) => <ArtisanCard key={a.id} a={a} />)}
          </div>
        </>
      )}
    </div>
  );
}
