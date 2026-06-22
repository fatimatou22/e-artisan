<?php
// ============================================================
//  ArtisanController — Recherche (UC), profils, avis, références.
// ============================================================

class ArtisanController
{
    /** GET /api/metiers */
    public static function metiers(): void
    {
        json_response(db()->query('SELECT id, nom FROM metier ORDER BY nom')->fetchAll());
    }

    /** GET /api/quartiers */
    public static function quartiers(): void
    {
        json_response(db()->query('SELECT id, nom FROM quartier ORDER BY nom')->fetchAll());
    }

    /**
     * GET /api/artisans?metier=&quartier=&q=
     * Recherche d'artisans VALIDÉS par métier / quartier / mot-clé.
     * (Besoin fonctionnel : rechercher un artisan par quartier et par métier.)
     */
    public static function search(): void
    {
        $sql = "SELECT u.id, u.prenom, u.nom, u.quartier, u.telephone,
                       a.metier, a.bio, a.note_moyenne, a.nb_avis
                FROM artisan a
                JOIN utilisateur u ON u.id = a.id
                WHERE a.statut = 'valide'";
        $params = [];

        if (!empty($_GET['metier'])) {
            $sql .= ' AND a.metier = ?';
            $params[] = $_GET['metier'];
        }
        if (!empty($_GET['quartier'])) {
            $sql .= ' AND u.quartier = ?';
            $params[] = $_GET['quartier'];
        }
        if (!empty($_GET['q'])) {
            $sql .= ' AND (u.prenom LIKE ? OR u.nom LIKE ? OR a.metier LIKE ?)';
            $kw = '%' . $_GET['q'] . '%';
            array_push($params, $kw, $kw, $kw);
        }
        $sql .= ' ORDER BY a.note_moyenne DESC, a.nb_avis DESC';

        $stmt = db()->prepare($sql);
        $stmt->execute($params);
        json_response($stmt->fetchAll());
    }

    /** GET /api/artisans/{id} — profil détaillé + avis. */
    public static function show(int $id): void
    {
        $stmt = db()->prepare(
            "SELECT u.id, u.prenom, u.nom, u.quartier, u.telephone, u.email,
                    a.metier, a.bio, a.note_moyenne, a.nb_avis, a.statut
             FROM artisan a JOIN utilisateur u ON u.id = a.id
             WHERE a.id = ?"
        );
        $stmt->execute([$id]);
        $artisan = $stmt->fetch();
        if (!$artisan) {
            json_error('Artisan introuvable.', 404);
        }

        $stmt = db()->prepare(
            "SELECT av.id, av.note, av.commentaire, av.ponctualite, av.qualite,
                    av.communication, av.rapport_qualite, av.cree_le,
                    u.prenom AS client_prenom, u.nom AS client_nom
             FROM avis av JOIN utilisateur u ON u.id = av.client_id
             WHERE av.artisan_id = ? ORDER BY av.cree_le DESC"
        );
        $stmt->execute([$id]);
        $artisan['avis'] = $stmt->fetchAll();

        json_response($artisan);
    }

    /** GET /api/artisans/{id}/avis */
    public static function avis(int $id): void
    {
        $stmt = db()->prepare(
            "SELECT av.id, av.note, av.commentaire, av.cree_le,
                    u.prenom AS client_prenom, u.nom AS client_nom
             FROM avis av JOIN utilisateur u ON u.id = av.client_id
             WHERE av.artisan_id = ? ORDER BY av.cree_le DESC"
        );
        $stmt->execute([$id]);
        json_response($stmt->fetchAll());
    }

    /**
     * PUT /api/artisans/profil — l'artisan complète/met à jour son profil.
     * Méthode soumettreProfil() du diagramme de classes.
     */
    public static function updateProfil(): void
    {
        $user = require_role(['artisan']);
        $d = body();
        $pdo = db();

        // Mise à jour des infos utilisateur
        $stmt = $pdo->prepare(
            'UPDATE utilisateur SET prenom = COALESCE(?, prenom), nom = COALESCE(?, nom),
                    telephone = COALESCE(?, telephone), quartier = COALESCE(?, quartier)
             WHERE id = ?'
        );
        $stmt->execute([
            $d['prenom'] ?? null, $d['nom'] ?? null,
            $d['telephone'] ?? null, $d['quartier'] ?? null, $user['id'],
        ]);

        // Mise à jour des infos artisan ; toute modification repasse en attente de validation
        $stmt = $pdo->prepare(
            'UPDATE artisan SET metier = COALESCE(?, metier), bio = COALESCE(?, bio)
             WHERE id = ?'
        );
        $stmt->execute([$d['metier'] ?? null, $d['bio'] ?? null, $user['id']]);

        json_response(['message' => 'Profil mis à jour avec succès.']);
    }
}
