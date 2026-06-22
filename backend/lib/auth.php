<?php
// ============================================================
//  Middleware d'authentification basé sur le jeton JWT.
// ============================================================

/** Lit le header Authorization: Bearer <token> et renvoie le token, ou null. */
function bearer_token(): ?string
{
    $headers = [];
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
    }
    $auth = $headers['Authorization'] ?? $headers['authorization']
        ?? $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';

    if (preg_match('/Bearer\s+(\S+)/i', $auth, $m)) {
        return $m[1];
    }
    return null;
}

/**
 * Exige un utilisateur authentifié. Renvoie le payload du jeton
 * (id, role, prenom, nom, email). Stoppe avec 401 sinon.
 */
function auth_user(): array
{
    $token = bearer_token();
    if (!$token) {
        json_error('Authentification requise.', 401);
    }
    $payload = jwt_decode($token, JWT_SECRET);
    if (!$payload) {
        json_error('Jeton invalide ou expiré.', 401);
    }
    return $payload;
}

/** Exige que l'utilisateur authentifié possède l'un des rôles donnés. */
function require_role(array $allowed): array
{
    $user = auth_user();
    if (!in_array($user['role'] ?? '', $allowed, true)) {
        json_error('Accès refusé : rôle insuffisant.', 403);
    }
    return $user;
}
