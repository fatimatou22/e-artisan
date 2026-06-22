import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);   // menu mobile ouvert ?

  const close = () => setOpen(false);
  const handleLogout = () => { close(); logout(); navigate('/'); };

  // On n'affiche le bouton "Retour" que lorsqu'on n'est pas déjà sur l'accueil.
  const showBack = location.pathname !== '/';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Bouton Retour (accueil) toujours accessible */}
        {showBack && (
          <button className="nav-back" onClick={() => { close(); navigate('/'); }}>
            ← Retour
          </button>
        )}

        <Link to="/" className="brand" onClick={close}>e<span>-</span>Artisan</Link>

        {/* Bouton hamburger (visible uniquement sur mobile) */}
        <button className="nav-toggle" aria-label="Menu" onClick={() => setOpen(!open)}>
          {open ? '✕' : '☰'}
        </button>

        <div className={`nav-links ${open ? 'open' : ''}`}>
          <Link to="/" onClick={close}>Accueil</Link>
          <Link to="/recherche" onClick={close}>Rechercher</Link>

          {!user && <Link to="/connexion" onClick={close}>Connexion</Link>}
          {!user && <Link to="/inscription" onClick={close}>Inscription</Link>}

          {user?.role === 'client' && <Link to="/mes-demandes" onClick={close}>Mes demandes</Link>}
          {user?.role === 'artisan' && <Link to="/espace-artisan" onClick={close}>Espace artisan</Link>}
          {user?.role === 'admin' && <Link to="/admin" onClick={close}>Tableau de bord</Link>}

          {user && (
            <>
              <span className="nav-tag">{user.prenom} · {user.role}</span>
              <a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Déconnexion</a>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}