<?php
// ============================================================
//  AdminController — Validation des profils + statistiques.
//  Méthodes validerProfil() et consulterStatistiques() (Administrateur).
// ============================================================

class AdminController
{
    /** GET /api/admin/artisans/en-attente — profils à valider. */
    public static function enAttente(): void
    {
        require_role(['admin']);
        $stmt = db()->query(
            "SELECT u.id, u.prenom, u.nom, u.email, u.telephone, u.quartier,
                    a.metier, a.bio, u.cree_le
             FROM artisan a JOIN utilisateur u ON u.id = a.id
             WHERE a.statut = 'en_attente' ORDER BY u.cree_le ASC"
        );
        json_response($stmt->fetchAll());
    }

    /** GET /api/admin/artisans — tous les artisans avec leur statut. */
    public static function tousArtisans(): void
    {
        require_role(['admin']);
        $stmt = db()->query(
            "SELECT u.id, u.prenom, u.nom, u.email, u.quartier,
                    a.metier, a.statut, a.note_moyenne, a.nb_avis
             FROM artisan a JOIN utilisateur u ON u.id = a.id
             ORDER BY FIELD(a.statut,'en_attente','valide','rejete'), u.nom"
        );
        json_response($stmt->fetchAll());
    }

    /** PUT /api/admin/artisans/{id}/valider */
    public static function valider(int $id): void
    {
        require_role(['admin']);
        self::setStatut($id, 'valide', 'Profil validé. L\'artisan a été notifié.');
    }

    /** PUT /api/admin/artisans/{id}/rejeter */
    public static function rejeter(int $id): void
    {
        require_role(['admin']);
        self::setStatut($id, 'rejete', 'Profil rejeté. L\'artisan a été notifié.');
    }

    /** GET /api/admin/stats — statistiques globales (consulterStatistiques). */
    public static function stats(): void
    {
        require_role(['admin']);
        $pdo = db();
        $one = fn(string $sql) => (int)$pdo->query($sql)->fetchColumn();

        $parMetier = $pdo->query(
            "SELECT a.metier, COUNT(*) AS total
             FROM artisan a WHERE a.statut='valide'
             GROUP BY a.metier ORDER BY total DESC"
        )->fetchAll();

        $parStatutDemande = $pdo->query(
            "SELECT statut, COUNT(*) AS total FROM demande_service GROUP BY statut"
        )->fetchAll();

        json_response([
            'clients'             => $one("SELECT COUNT(*) FROM utilisateur WHERE role='client'"),
            'artisans_total'      => $one("SELECT COUNT(*) FROM artisan"),
            'artisans_valides'    => $one("SELECT COUNT(*) FROM artisan WHERE statut='valide'"),
            'artisans_en_attente' => $one("SELECT COUNT(*) FROM artisan WHERE statut='en_attente'"),
            'demandes_total'      => $one("SELECT COUNT(*) FROM demande_service"),
            'avis_total'          => $one("SELECT COUNT(*) FROM avis"),
            'artisans_par_metier' => $parMetier,
            'demandes_par_statut' => $parStatutDemande,
        ]);
    }

    private static function setStatut(int $id, string $statut, string $message): void
    {
        $pdo = db();
        $stmt = $pdo->prepare('SELECT id FROM artisan WHERE id = ?');
        $stmt->execute([$id]);
        if (!$stmt->fetch()) {
            json_error('Artisan introuvable.', 404);
        }
        $stmt = $pdo->prepare('UPDATE artisan SET statut = ? WHERE id = ?');
        $stmt->execute([$statut, $id]);
        json_response(['message' => $message, 'statut' => $statut]);
    }
}
