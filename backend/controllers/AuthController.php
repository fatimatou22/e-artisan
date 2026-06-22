<?php
// ============================================================
//  AuthController — Inscription, Connexion (UC-01), profil courant.
// ============================================================

class AuthController
{
    /** POST /api/auth/register  — inscription d'un client ou d'un artisan. */
    public static function register(): void
    {
        $d = body();
        require_fields($d, ['prenom', 'nom', 'email', 'mot_de_passe', 'role']);

        $role = $d['role'];
        if (!in_array($role, ['client', 'artisan'], true)) {
            json_error("Le rôle doit être « client » ou « artisan ».", 422);
        }
        if (!filter_var($d['email'], FILTER_VALIDATE_EMAIL)) {
            json_error('Adresse email invalide.', 422);
        }
        if (strlen($d['mot_de_passe']) < 6) {
            json_error('Le mot de passe doit faire au moins 6 caractères.', 422);
        }

        $pdo = db();

        // Email déjà utilisé ?
        $stmt = $pdo->prepare('SELECT id FROM utilisateur WHERE email = ?');
        $stmt->execute([$d['email']]);
        if ($stmt->fetch()) {
            json_error('Cet email est déjà utilisé.', 409);
        }

        $pdo->beginTransaction();
        try {
            $hash = password_hash($d['mot_de_passe'], PASSWORD_DEFAULT);
            $stmt = $pdo->prepare(
                'INSERT INTO utilisateur (prenom, nom, email, mot_de_passe, telephone, quartier, role)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                trim($d['prenom']), trim($d['nom']), trim($d['email']), $hash,
                $d['telephone'] ?? null, $d['quartier'] ?? null, $role,
            ]);
            $id = (int)$pdo->lastInsertId();

            // Si artisan : créer la ligne artisan (statut « en_attente » de validation admin)
            if ($role === 'artisan') {
                require_fields($d, ['metier']);
                $stmt = $pdo->prepare(
                    'INSERT INTO artisan (id, metier, bio, statut) VALUES (?, ?, ?, "en_attente")'
                );
                $stmt->execute([$id, $d['metier'], $d['bio'] ?? null]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            json_error('Erreur lors de l\'inscription : ' . $e->getMessage(), 500);
        }

        json_response([
            'message' => $role === 'artisan'
                ? 'Inscription réussie. Votre profil sera validé par un administrateur.'
                : 'Inscription réussie.',
            'token'   => self::issueToken($id, $d['prenom'], $d['nom'], $d['email'], $role),
            'user'    => ['id' => $id, 'prenom' => $d['prenom'], 'nom' => $d['nom'], 'email' => $d['email'], 'role' => $role],
        ], 201);
    }

    /** POST /api/auth/login  — UC-01 : S'authentifier. */
    public static function login(): void
    {
        $d = body();
        require_fields($d, ['email', 'mot_de_passe']);

        $stmt = db()->prepare('SELECT * FROM utilisateur WHERE email = ?');
        $stmt->execute([$d['email']]);
        $u = $stmt->fetch();

        // Scénario alternatif : identifiants incorrects.
        if (!$u || !password_verify($d['mot_de_passe'], $u['mot_de_passe'])) {
            json_error('Email ou mot de passe incorrect. Veuillez réessayer.', 401);
        }

        json_response([
            'message' => 'Connexion réussie.',
            'token'   => self::issueToken($u['id'], $u['prenom'], $u['nom'], $u['email'], $u['role']),
            'user'    => [
                'id' => (int)$u['id'], 'prenom' => $u['prenom'], 'nom' => $u['nom'],
                'email' => $u['email'], 'role' => $u['role'],
            ],
        ]);
    }

    /** GET /api/auth/me — renvoie le profil de l'utilisateur connecté. */
    public static function me(): void
    {
        $user = auth_user();
        $stmt = db()->prepare(
            'SELECT u.id, u.prenom, u.nom, u.email, u.telephone, u.quartier, u.role,
                    a.metier, a.bio, a.note_moyenne, a.nb_avis, a.statut
             FROM utilisateur u
             LEFT JOIN artisan a ON a.id = u.id
             WHERE u.id = ?'
        );
        $stmt->execute([$user['id']]);
        $row = $stmt->fetch();
        if (!$row) {
            json_error('Utilisateur introuvable.', 404);
        }
        json_response($row);
    }

    private static function issueToken($id, $prenom, $nom, $email, $role): string
    {
        return jwt_encode([
            'id'     => (int)$id,
            'prenom' => $prenom,
            'nom'    => $nom,
            'email'  => $email,
            'role'   => $role,
            'iat'    => time(),
            'exp'    => time() + JWT_EXPIRE,
        ], JWT_SECRET);
    }
}
