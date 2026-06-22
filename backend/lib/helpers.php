<?php
// ============================================================
//  Fonctions utilitaires : lecture du corps JSON, réponses JSON.
// ============================================================

/** Renvoie une réponse JSON et arrête le script. */
function json_response($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Raccourci pour une erreur JSON. */
function json_error(string $message, int $code = 400): void
{
    json_response(['error' => $message], $code);
}

/** Récupère et décode le corps JSON de la requête. */
function body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/** Vérifie que les champs requis sont présents et non vides. */
function require_fields(array $data, array $fields): void
{
    foreach ($fields as $f) {
        if (!isset($data[$f]) || trim((string)$data[$f]) === '') {
            json_error("Le champ « $f » est obligatoire.", 422);
        }
    }
}
