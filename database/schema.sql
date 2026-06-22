-- ============================================================
--  e-Artisan  ·  Base de données MySQL
--  Projet Digital · Dakar, Sénégal · Groupe 4
--  Modèle issu du diagramme de classes UML (Présentation 3)
-- ============================================================
--  Import :  phpMyAdmin > Importer > ce fichier
--  ou en ligne de commande :
--     mysql -u root < schema.sql
-- ============================================================

-- ------------------------------------------------------------
--  Table de base : utilisateur (authentification commune)
--  Généralise Client / Artisan / Administrateur du diagramme.
-- ------------------------------------------------------------
CREATE TABLE utilisateur (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    prenom        VARCHAR(80)  NOT NULL,
    nom           VARCHAR(80)  NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe  VARCHAR(255) NOT NULL,           -- haché (password_hash)
    telephone     VARCHAR(30)  DEFAULT NULL,
    quartier      VARCHAR(80)  DEFAULT NULL,
    role          ENUM('client','artisan','admin') NOT NULL DEFAULT 'client',
    cree_le       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  Table artisan : attributs spécifiques (héritage)
--  id == utilisateur.id
-- ------------------------------------------------------------
CREATE TABLE artisan (
    id            INT PRIMARY KEY,
    metier        VARCHAR(80)  NOT NULL,
    bio           TEXT         DEFAULT NULL,
    note_moyenne  DECIMAL(3,2) NOT NULL DEFAULT 0.00,
    nb_avis       INT          NOT NULL DEFAULT 0,
    -- statut de validation par l'administrateur
    statut        ENUM('en_attente','valide','rejete') NOT NULL DEFAULT 'en_attente',
    CONSTRAINT fk_artisan_utilisateur
        FOREIGN KEY (id) REFERENCES utilisateur(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  DemandeService : Client (1) --envoie--> (*) ; Artisan (1) --reçoit--> (*)
-- ------------------------------------------------------------
CREATE TABLE demande_service (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    client_id      INT NOT NULL,
    artisan_id     INT NOT NULL,
    service        VARCHAR(150) NOT NULL,          -- ex : "Réparation fuite d'eau"
    description    TEXT         DEFAULT NULL,
    adresse        VARCHAR(200) DEFAULT NULL,
    date_souhaitee DATE         DEFAULT NULL,
    creneau        VARCHAR(60)  DEFAULT NULL,       -- ex : "Matin (8h–12h)"
    statut         ENUM('en_attente','acceptee','refusee','terminee')
                   NOT NULL DEFAULT 'en_attente',
    cree_le        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_demande_client  FOREIGN KEY (client_id)  REFERENCES utilisateur(id) ON DELETE CASCADE,
    CONSTRAINT fk_demande_artisan FOREIGN KEY (artisan_id) REFERENCES artisan(id)      ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  Avis : Client (1) --dépose--> (*) ; Avis (*) --concerne--> (1) Artisan
--  Critères détaillés issus de la maquette UC-03
-- ------------------------------------------------------------
CREATE TABLE avis (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    client_id     INT NOT NULL,
    artisan_id    INT NOT NULL,
    demande_id    INT DEFAULT NULL,
    note          TINYINT NOT NULL,                 -- 1 à 5 étoiles
    commentaire   TEXT    DEFAULT NULL,
    ponctualite   TINYINT DEFAULT NULL,             -- 0 à 100 (%)
    qualite       TINYINT DEFAULT NULL,
    communication TINYINT DEFAULT NULL,
    rapport_qualite TINYINT DEFAULT NULL,
    cree_le       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_avis_client  FOREIGN KEY (client_id)  REFERENCES utilisateur(id) ON DELETE CASCADE,
    CONSTRAINT fk_avis_artisan FOREIGN KEY (artisan_id) REFERENCES artisan(id)      ON DELETE CASCADE,
    CONSTRAINT fk_avis_demande FOREIGN KEY (demande_id) REFERENCES demande_service(id) ON DELETE SET NULL,
    CONSTRAINT chk_note CHECK (note BETWEEN 1 AND 5)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  Données de référence (métiers et quartiers)
-- ------------------------------------------------------------
CREATE TABLE metier (
    id  INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(60) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE quartier (
    id  INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(60) NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO metier (nom) VALUES
    ('Plombier'), ('Menuisier'), ('Électricien'), ('Peintre'),
    ('Mécanicien'), ('Maçon'), ('Couturier'), ('Frigoriste');

INSERT INTO quartier (nom) VALUES
    ('Médina'), ('Plateau'), ('Grand Dakar'), ('Yoff'), ('Ouakam'),
    ('Parcelles Assainies'), ('Pikine'), ('Guédiawaye'), ('Liberté 6'), ('Point E');

-- ============================================================
--  JEU DE DONNÉES DE DÉMONSTRATION
--  Tous les mots de passe ci-dessous valent :  passer123
--  (haché avec password_hash / PASSWORD_DEFAULT)
-- ============================================================
SET @pwd := '$2b$10$QEoF/Ns6yH4avPrYGF34TeS0d..35sx4vRiUGVUDMsAKaW7988cy.';

-- --- Administrateur ---
INSERT INTO utilisateur (prenom, nom, email, mot_de_passe, role) VALUES
    ('Abdoulaye', 'Sarr', 'admin@e-artisan.sn', @pwd, 'admin');

-- --- Clients ---
INSERT INTO utilisateur (prenom, nom, email, mot_de_passe, telephone, quartier, role) VALUES
    ('Fatimatou', 'Pouye', 'fatima.pouye@gmail.com', @pwd, '77 123 45 67', 'Médina', 'client'),
    ('Mariam', 'Touraki', 'mariam.touraki@gmail.com', @pwd, '78 234 56 78', 'Plateau', 'client');

-- --- Artisans (utilisateur + artisan) ---
INSERT INTO utilisateur (prenom, nom, email, mot_de_passe, telephone, quartier, role) VALUES
    ('Moussa', 'Diallo',  'moussa.diallo@e-artisan.sn',  @pwd, '77 555 11 22', 'Médina', 'artisan'),  -- id 4
    ('Cheikh', 'Ndiaye',  'cheikh.ndiaye@e-artisan.sn',  @pwd, '76 444 33 22', 'Yoff',   'artisan'),  -- id 5
    ('Awa',    'Sow',     'awa.sow@e-artisan.sn',        @pwd, '70 888 99 00', 'Plateau','artisan'),  -- id 6
    ('Ibrahima','Fall',   'ibrahima.fall@e-artisan.sn',  @pwd, '77 222 88 44', 'Pikine', 'artisan');  -- id 7

INSERT INTO artisan (id, metier, bio, note_moyenne, nb_avis, statut) VALUES
    (4, 'Plombier',    'Plombier expérimenté, interventions rapides sur Dakar.', 4.40, 18, 'valide'),
    (5, 'Électricien', 'Installations et dépannages électriques résidentiels.',  4.10, 12, 'valide'),
    (6, 'Peintre',     'Peinture intérieure et extérieure, finitions soignées.', 4.70, 25, 'valide'),
    (7, 'Menuisier',   'Fabrication de meubles sur mesure et réparations.',      0.00, 0,  'en_attente');

-- --- Quelques demandes et avis de démonstration ---
INSERT INTO demande_service (client_id, artisan_id, service, description, adresse, date_souhaitee, creneau, statut) VALUES
    (2, 4, 'Réparation fuite d''eau', 'Fuite sous l''évier depuis hier soir. Besoin urgent.', 'Rue 12, Médina, Dakar', '2025-04-28', 'Matin (8h–12h)', 'terminee'),
    (3, 6, 'Peinture salon',          'Repeindre le salon en blanc cassé.',                    'Plateau, Dakar',        '2025-05-10', 'Après-midi (14h–18h)', 'acceptee');

INSERT INTO avis (client_id, artisan_id, demande_id, note, commentaire, ponctualite, qualite, communication, rapport_qualite) VALUES
    (2, 4, 1, 5, 'Très professionnel et rapide ! Il a réglé ma fuite en moins d''une heure. Je le recommande vivement !', 100, 100, 80, 80);
