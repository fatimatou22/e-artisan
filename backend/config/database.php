<?php
// ============================================================
//  Connexion à la base de données MySQL (PDO)
//  Adaptez ces valeurs si votre XAMPP a un mot de passe root.
// ============================================================

const DB_HOST = '127.0.0.1';
const DB_NAME = 'eartisan';
const DB_USER = 'root';
const DB_PASS = '';          // XAMPP : root sans mot de passe par défaut
const DB_PORT = 3306;

// Clé secrète pour signer les jetons JWT — À CHANGER en production.
const JWT_SECRET = 'e-artisan-secret-groupe4-dakar-2025';
const JWT_EXPIRE = 86400;    // durée de validité d'un jeton : 24 h (en secondes)

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            DB_HOST, DB_PORT, DB_NAME);
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        } catch (PDOException $e) {
            http_response_code(500);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Connexion à la base impossible : ' . $e->getMessage()]);
            exit;
        }
    }
    return $pdo;
}
