<?php
// ============================================================
//  e-Artisan · API REST (PHP / MySQL)
//  Point d'entrée unique — toutes les requêtes passent par ici.
//  Architecture Three-Tier : couche métier (back-end).
// ============================================================

// ---- CORS (autorise le front React, ex. http://localhost:5173) ----
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Pré-vol CORS : on répond immédiatement.
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require __DIR__ . '/config/database.php';
require __DIR__ . '/lib/helpers.php';
require __DIR__ . '/lib/jwt.php';
require __DIR__ . '/lib/auth.php';
require __DIR__ . '/controllers/AuthController.php';
require __DIR__ . '/controllers/ArtisanController.php';
require __DIR__ . '/controllers/DemandeController.php';
require __DIR__ . '/controllers/AvisController.php';
require __DIR__ . '/controllers/AdminController.php';

// ---- Détermination de la route (indépendante du dossier d'installation) ----
$scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])); // ex: /eartisan-api
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($scriptDir !== '/' && strpos($uri, $scriptDir) === 0) {
    $uri = substr($uri, strlen($scriptDir));
}
$path   = '/' . trim($uri, '/');
$method = $_SERVER['REQUEST_METHOD'];

// ---- Table de routage ----
//  Chaque entrée : [METHODE, motif, callback].  {id} = entier capturé.
$routes = [
    ['POST', '/api/auth/register', fn() => AuthController::register()],
    ['POST', '/api/auth/login',    fn() => AuthController::login()],
    ['GET',  '/api/auth/me',       fn() => AuthController::me()],

    ['GET',  '/api/metiers',       fn() => ArtisanController::metiers()],
    ['GET',  '/api/quartiers',     fn() => ArtisanController::quartiers()],

    ['GET',  '/api/artisans',            fn() => ArtisanController::search()],
    ['PUT',  '/api/artisans/profil',     fn() => ArtisanController::updateProfil()],
    ['GET',  '/api/artisans/{id}',       fn($id) => ArtisanController::show($id)],
    ['GET',  '/api/artisans/{id}/avis',  fn($id) => ArtisanController::avis($id)],

    ['POST', '/api/demandes',            fn() => DemandeController::create()],
    ['GET',  '/api/demandes',            fn() => DemandeController::mesDemandes()],
    ['GET',  '/api/demandes/recues',     fn() => DemandeController::demandesRecues()],
    ['PUT',  '/api/demandes/{id}/repondre', fn($id) => DemandeController::repondre($id)],
    ['PUT',  '/api/demandes/{id}/terminer', fn($id) => DemandeController::terminer($id)],

    ['POST', '/api/avis',                fn() => AvisController::create()],

    ['GET',  '/api/admin/artisans/en-attente',     fn() => AdminController::enAttente()],
    ['GET',  '/api/admin/artisans',                fn() => AdminController::tousArtisans()],
    ['PUT',  '/api/admin/artisans/{id}/valider',   fn($id) => AdminController::valider($id)],
    ['PUT',  '/api/admin/artisans/{id}/rejeter',   fn($id) => AdminController::rejeter($id)],
    ['GET',  '/api/admin/stats',                   fn() => AdminController::stats()],
];

// ---- Dispatch ----
foreach ($routes as [$rMethod, $pattern, $handler]) {
    if ($rMethod !== $method) {
        continue;
    }
    // Transforme le motif en expression régulière.
    $regex = '#^' . preg_replace('#\{id\}#', '(\d+)', $pattern) . '$#';
    if (preg_match($regex, $path, $m)) {
        array_shift($m);                       // retire la correspondance complète
        $args = array_map('intval', $m);       // les {id} sont des entiers
        $handler(...$args);
        exit;
    }
}

// Aucune route ne correspond.
json_error("Route introuvable : $method $path", 404);
