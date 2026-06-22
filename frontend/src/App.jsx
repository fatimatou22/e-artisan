import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Accueil from './pages/Accueil';
import Connexion from './pages/Connexion';
import Inscription from './pages/Inscription';
import Recherche from './pages/Recherche';
import ProfilArtisan from './pages/ProfilArtisan';
import FaireDemande from './pages/FaireDemande';
import MesDemandes from './pages/MesDemandes';
import EspaceArtisan from './pages/EspaceArtisan';
import DeposerAvis from './pages/DeposerAvis';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/recherche" element={<Recherche />} />
        <Route path="/artisan/:id" element={<ProfilArtisan />} />

        <Route path="/demande/:artisanId" element={
          <ProtectedRoute roles={['client']}><FaireDemande /></ProtectedRoute>
        } />
        <Route path="/mes-demandes" element={
          <ProtectedRoute roles={['client']}><MesDemandes /></ProtectedRoute>
        } />
        <Route path="/avis/:artisanId" element={
          <ProtectedRoute roles={['client']}><DeposerAvis /></ProtectedRoute>
        } />
        <Route path="/espace-artisan" element={
          <ProtectedRoute roles={['artisan']}><EspaceArtisan /></ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
        } />
      </Routes>
    </>
  );
}
