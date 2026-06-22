<?php
// ============================================================
//  JWT minimal (HS256) en PHP pur — aucune dépendance externe.
//  Suffisant pour un projet pédagogique (cf. "Sécurité JWT" slide 4b).
// ============================================================

function b64url_encode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function b64url_decode(string $data): string
{
    return base64_decode(strtr($data, '-_', '+/'));
}

function jwt_encode(array $payload, string $secret): string
{
    $header  = ['typ' => 'JWT', 'alg' => 'HS256'];
    $segHead = b64url_encode(json_encode($header));
    $segLoad = b64url_encode(json_encode($payload));
    $sig     = hash_hmac('sha256', "$segHead.$segLoad", $secret, true);
    $segSig  = b64url_encode($sig);
    return "$segHead.$segLoad.$segSig";
}

function jwt_decode(string $token, string $secret): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }
    [$segHead, $segLoad, $segSig] = $parts;
    $expected = b64url_encode(hash_hmac('sha256', "$segHead.$segLoad", $secret, true));
    if (!hash_equals($expected, $segSig)) {
        return null;                       // signature invalide
    }
    $payload = json_decode(b64url_decode($segLoad), true);
    if (!is_array($payload)) {
        return null;
    }
    if (isset($payload['exp']) && $payload['exp'] < time()) {
        return null;                       // jeton expiré
    }
    return $payload;
}
