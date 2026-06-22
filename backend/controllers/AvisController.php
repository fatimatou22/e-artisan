<?php
// ============================================================
//  AvisController — UC-03 : Déposer une note et un avis.
//  Méthode deposerAvis() du diagramme de classes.
// ============================================================

class AvisController
{
    /** POST /api/avis  — le client évalue l'artisan après le service. */
    public static function create(): void
    {
        $user = require_role(['client']);
        $d = body();
        require_fields($d, ['artisan_id', 'note']);

        $note = (int)$d['note'];
        // Scénario alternatif UC-03 : soumis sans note valide.
        if ($note < 1 || $note > 5) {
            json_error('Veuillez attribuer une note entre 1 et 5 avant de soumettre.', 422);
        }

        $pdo = db();

        // L'artisan existe ?
        $stmt = $pdo->prepare('SELECT id FROM artisan WHERE id = ?');
        $stmt->execute([$d['artisan_id']]);
        if (!$stmt->fetch()) {
            json_error('Artisan introuvable.', 404);
        }

        // Précondition : avis non encore déposé pour cette demande.
        if (!empty($d['demande_id'])) {
            $stmt = $pdo->prepare('SELECT id FROM avis WHERE demande_id = ? AND client_id = ?');
            $stmt->execute([$d['demande_id'], $user['id']]);
            if ($stmt->fetch()) {
                json_error('Vous avez déjà déposé un avis pour ce service.', 409);
            }
        }

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare(
                'INSERT INTO avis
                    (client_id, artisan_id, demande_id, note, commentaire,
                     ponctualite, qualite, communication, rapport_qualite)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $user['id'], $d['artisan_id'], $d['demande_id'] ?? null, $note,
                $d['commentaire'] ?? null,
                $d['ponctualite'] ?? null, $d['qualite'] ?? null,
                $d['communication'] ?? null, $d['rapport_qualite'] ?? null,
            ]);

            // Recalcul de la note moyenne (système met à jour la note moyenne).
            $stmt = $pdo->prepare(
                'UPDATE artisan a
                 SET a.note_moyenne = (SELECT ROUND(AVG(note), 2) FROM avis WHERE artisan_id = ?),
                     a.nb_avis      = (SELECT COUNT(*)            FROM avis WHERE artisan_id = ?)
                 WHERE a.id = ?'
            );
            $stmt->execute([$d['artisan_id'], $d['artisan_id'], $d['artisan_id']]);

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            json_error('Erreur lors de l\'enregistrement de l\'avis : ' . $e->getMessage(), 500);
        }

        // Nouvelle moyenne renvoyée au client.
        $stmt = $pdo->prepare('SELECT note_moyenne, nb_avis FROM artisan WHERE id = ?');
        $stmt->execute([$d['artisan_id']]);
        $a = $stmt->fetch();

        json_response([
            'message'      => 'Avis publié ! La note de l\'artisan a été mise à jour.',
            'note_moyenne' => (float)$a['note_moyenne'],
            'nb_avis'      => (int)$a['nb_avis'],
        ], 201);
    }
}
