<?php
// ============================================================
//  DemandeController — Demandes de service.
//  UC-02 : Faire une demande · OP3 : Réponse de l'artisan.
// ============================================================

class DemandeController
{
    /**
     * POST /api/demandes — le client envoie une demande de service (UC-02).
     * Méthode envoyerDemande() du diagramme de classes.
     */
    public static function create(): void
    {
        $user = require_role(['client']);
        $d = body();
        require_fields($d, ['artisan_id', 'service']);

        $pdo = db();

        // L'artisan doit exister et être validé (précondition UC-02).
        $stmt = $pdo->prepare("SELECT statut FROM artisan WHERE id = ?");
        $stmt->execute([$d['artisan_id']]);
        $artisan = $stmt->fetch();
        if (!$artisan) {
            json_error('Artisan introuvable.', 404);
        }
        if ($artisan['statut'] !== 'valide') {
            json_error('Cet artisan n\'est pas disponible pour le moment.', 409);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO demande_service
                (client_id, artisan_id, service, description, adresse, date_souhaitee, creneau, statut)
             VALUES (?, ?, ?, ?, ?, ?, ?, "en_attente")'
        );
        $stmt->execute([
            $user['id'], $d['artisan_id'], $d['service'],
            $d['description'] ?? null, $d['adresse'] ?? null,
            $d['date_souhaitee'] ?? null, $d['creneau'] ?? null,
        ]);

        json_response([
            'message' => 'Demande envoyée ! L\'artisan a été notifié.',
            'id'      => (int)$pdo->lastInsertId(),
        ], 201);
    }

    /** GET /api/demandes — demandes ENVOYÉES par le client connecté. */
    public static function mesDemandes(): void
    {
        $user = require_role(['client']);
        $stmt = db()->prepare(
            "SELECT ds.*, u.prenom AS artisan_prenom, u.nom AS artisan_nom, a.metier,
                    EXISTS(SELECT 1 FROM avis av WHERE av.demande_id = ds.id) AS avis_depose
             FROM demande_service ds
             JOIN artisan a ON a.id = ds.artisan_id
             JOIN utilisateur u ON u.id = ds.artisan_id
             WHERE ds.client_id = ? ORDER BY ds.cree_le DESC"
        );
        $stmt->execute([$user['id']]);
        json_response($stmt->fetchAll());
    }

    /** GET /api/demandes/recues — demandes REÇUES par l'artisan connecté. */
    public static function demandesRecues(): void
    {
        $user = require_role(['artisan']);
        $stmt = db()->prepare(
            "SELECT ds.*, u.prenom AS client_prenom, u.nom AS client_nom, u.telephone AS client_tel
             FROM demande_service ds
             JOIN utilisateur u ON u.id = ds.client_id
             WHERE ds.artisan_id = ? ORDER BY ds.cree_le DESC"
        );
        $stmt->execute([$user['id']]);
        json_response($stmt->fetchAll());
    }

    /**
     * PUT /api/demandes/{id}/repondre — l'artisan accepte ou refuse (OP3).
     * Méthode repondre() du diagramme de classes.  Body : {"action":"accepter"|"refuser"}
     */
    public static function repondre(int $id): void
    {
        $user = require_role(['artisan']);
        $d = body();
        $action = $d['action'] ?? '';
        if (!in_array($action, ['accepter', 'refuser'], true)) {
            json_error('Action invalide (accepter ou refuser).', 422);
        }

        $pdo = db();
        $stmt = $pdo->prepare('SELECT * FROM demande_service WHERE id = ? AND artisan_id = ?');
        $stmt->execute([$id, $user['id']]);
        $demande = $stmt->fetch();
        if (!$demande) {
            json_error('Demande introuvable.', 404);
        }
        if ($demande['statut'] !== 'en_attente') {
            json_error('Cette demande a déjà été traitée.', 409);
        }

        $statut = $action === 'accepter' ? 'acceptee' : 'refusee';
        $stmt = $pdo->prepare('UPDATE demande_service SET statut = ? WHERE id = ?');
        $stmt->execute([$statut, $id]);

        json_response([
            'message' => $action === 'accepter'
                ? 'Demande acceptée. Le client a été notifié.'
                : 'Demande refusée. Le client a été notifié.',
            'statut'  => $statut,
        ]);
    }

    /** PUT /api/demandes/{id}/terminer — marque le service comme terminé. */
    public static function terminer(int $id): void
    {
        $user = auth_user();
        $pdo = db();
        $stmt = $pdo->prepare(
            'SELECT * FROM demande_service WHERE id = ? AND (client_id = ? OR artisan_id = ?)'
        );
        $stmt->execute([$id, $user['id'], $user['id']]);
        $demande = $stmt->fetch();
        if (!$demande) {
            json_error('Demande introuvable.', 404);
        }
        if ($demande['statut'] !== 'acceptee') {
            json_error('Seule une demande acceptée peut être terminée.', 409);
        }
        $stmt = $pdo->prepare('UPDATE demande_service SET statut = "terminee" WHERE id = ?');
        $stmt->execute([$id]);
        json_response(['message' => 'Service marqué comme terminé.', 'statut' => 'terminee']);
    }
}
