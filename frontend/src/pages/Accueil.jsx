import { Link } from 'react-router-dom';

const METIERS = ['Plombier', 'Menuisier', 'Électricien', 'Peintre', 'Mécanicien', 'Maçon', 'Couturier', 'Frigoriste'];

export default function Accueil() {
  return (
    <div className="container">
      <div className="hero">
        <h1>Trouvez le bon <span>artisan</span> près de chez vous</h1>
        <p>
          e-Artisan met en relation les artisans et les clients à Dakar.
          Recherchez par métier et par quartier, contactez en un clic, et notez le service reçu.
        </p>
        <div className="row" style={{ maxWidth: 420 }}>
          <Link to="/recherche" className="btn btn-gold">🔍 Rechercher un artisan</Link>
          <Link to="/inscription" className="btn btn-outline">Devenir artisan</Link>
        </div>
        <div className="metiers-pills">
          {METIERS.map((m) => <span key={m}>{m}</span>)}
        </div>
      </div>

      <div className="grid grid-3">
        <div className="card">
          <h3>1 · Recherchez</h3>
          <p className="muted">Filtrez les artisans par métier et par quartier de Dakar.</p>
        </div>
        <div className="card">
          <h3>2 · Demandez</h3>
          <p className="muted">Envoyez une demande de service détaillée à l'artisan choisi.</p>
        </div>
        <div className="card">
          <h3>3 · Notez</h3>
          <p className="muted">Après le service, déposez une note et un avis pour aider les autres clients.</p>
        </div>
      </div>
    </div>
  );
}
