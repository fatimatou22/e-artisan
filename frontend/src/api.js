// ============================================================
//  Client API — un seul point pour parler au back-end PHP.
// ============================================================

const BASE = import.meta.env.VITE_API_URL || 'http://localhost/eartisan-api';

function getToken() {
  return localStorage.getItem('ea_token');
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && getToken()) {
    headers['Authorization'] = `Bearer ${getToken()}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(data?.error || `Erreur ${res.status}`);
  }
  return data;
}

export const api = {
  // --- Authentification ---
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: () => request('/api/auth/me', { auth: true }),

  // --- Références ---
  metiers: () => request('/api/metiers'),
  quartiers: () => request('/api/quartiers'),

  // --- Artisans ---
  searchArtisans: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v))
    ).toString();
    return request(`/api/artisans${qs ? `?${qs}` : ''}`);
  },
  artisan: (id) => request(`/api/artisans/${id}`),
  updateProfil: (payload) => request('/api/artisans/profil', { method: 'PUT', body: payload, auth: true }),

  // --- Demandes ---
  creerDemande: (payload) => request('/api/demandes', { method: 'POST', body: payload, auth: true }),
  mesDemandes: () => request('/api/demandes', { auth: true }),
  demandesRecues: () => request('/api/demandes/recues', { auth: true }),
  repondreDemande: (id, action) =>
    request(`/api/demandes/${id}/repondre`, { method: 'PUT', body: { action }, auth: true }),
  terminerDemande: (id) =>
    request(`/api/demandes/${id}/terminer`, { method: 'PUT', auth: true }),

  // --- Avis ---
  deposerAvis: (payload) => request('/api/avis', { method: 'POST', body: payload, auth: true }),

  // --- Admin ---
  adminEnAttente: () => request('/api/admin/artisans/en-attente', { auth: true }),
  adminArtisans: () => request('/api/admin/artisans', { auth: true }),
  adminValider: (id) => request(`/api/admin/artisans/${id}/valider`, { method: 'PUT', auth: true }),
  adminRejeter: (id) => request(`/api/admin/artisans/${id}/rejeter`, { method: 'PUT', auth: true }),
  adminStats: () => request('/api/admin/stats', { auth: true }),
};
