-- ==========================================
-- 1. CATALOGUE DES CULTURES
-- ==========================================
INSERT INTO culture (id, nom, type, saison, cycle_en_jours, cout_par_hectare, rendement_estime_par_hectare, prix_moyen_marche) VALUES 
(1, 'Maïs', 'Céréale', 'Toutes saisons', 90, 150000.0, 4.5, 250.0),
(2, 'Tomate', 'Maraîcher', 'Saison sèche', 90, 400000.0, 15.0, 350.0),
(3, 'Manioc', 'Tubercule', 'Saison des pluies', 300, 200000.0, 20.0, 150.0),
(4, 'Piment', 'Maraîcher', 'Toutes saisons', 120, 300000.0, 3.5, 800.0),
(5, 'Arachide', 'Légumineuse', 'Saison des pluies', 100, 120000.0, 1.8, 500.0),
(6, 'Banane-plantain', 'Fruitier', 'Toutes saisons', 360, 500000.0, 12.0, 200.0),
(7, 'Oignon', 'Maraîcher', 'Saison sèche', 100, 350000.0, 18.0, 400.0);

-- ==========================================
-- 2. CATALOGUE DES TYPES D'ÉLEVAGE
-- ==========================================
INSERT INTO type_elevage (id, nom, cycle_en_jours, cout_par_unite, prix_moyen_vente) VALUES 
(1, 'Poulets de chair', 45, 1800.0, 2800.0),
(2, 'Poules pondeuses', 540, 4500.0, 6000.0),
(3, 'Porcs (Engraissement)', 180, 45000.0, 95000.0),
(4, 'Lapins (Cuniculture)', 90, 2500.0, 5000.0),
(5, 'Poissons (Pisciculture)', 180, 1200.0, 2500.0),
(6, 'Bovins (Embouche)', 90, 250000.0, 450000.0);

-- ==========================================
-- 3. ÉTAPES MODÈLES POUR L'AGENDA AUTOMATIQUE
-- ==========================================

-- --- 🌽 ÉTAPES : MAÏS (Culture ID = 1) ---
INSERT INTO etape_modele (id, titre, description, jour_relatif, culture_id, type_elevage_id) VALUES
(1, 'Semis', 'Labour, fertilisation de fond et mise en terre', 0, 1, NULL),
(2, 'Premier désherbage', 'Nettoyage mécanique ou manuel de la parcelle', 14, 1, NULL),
(3, 'Buttage & Urée', 'Buttage des pieds et apport d''engrais azoté', 30, 1, NULL),
(4, 'Traitement Chenilles', 'Passage phytosanitaire ciblé si alerte', 45, 1, NULL),
(5, 'Deuxième engrais', 'Apport de fertilisant NPK de croissance', 60, 1, NULL),
(6, 'Récolte', 'Récolte, égrenage et mise au séchoir', 90, 1, NULL);

-- --- 🍅 ÉTAPES : TOMATE (Culture ID = 2) ---
INSERT INTO etape_modele (id, titre, description, jour_relatif, culture_id, type_elevage_id) VALUES
(7, 'Repiquage', 'Mise en terre des jeunes plants de pépinière', 0, 2, NULL),
(8, 'Fongicide J7', 'Traitement préventif contre le Mildiou', 7, 2, NULL),
(9, 'Tuteurage', 'Installation des tuteurs pour soutenir les futurs fruits', 15, 2, NULL),
(10, 'Engrais Potasse', 'Apport de fertilisant de fructification', 30, 2, NULL),
(11, 'Taille', 'Ébourgeonnage et liage régulier des branches', 40, 2, NULL),
(12, 'Récolte Tomates', 'Début de la cueillette étalée sur un mois', 65, 2, NULL);

-- --- 🍗 ÉTAPES : POULETS DE CHAIR (Élevage ID = 1) ---
INSERT INTO etape_modele (id, titre, description, jour_relatif, culture_id, type_elevage_id) VALUES
(13, 'Arrivée poussins', 'Mise en poussinière, chauffage et pré-starter', 0, NULL, 1),
(14, 'Vaccin Gumboro', 'Première alerte sanitaire obligatoire', 7, NULL, 1),
(15, 'Vaccin Newcastle', 'Rappel Gumboro et vaccin anti pseudo-peste', 14, NULL, 1),
(16, 'Aliment Croissance', 'Transition alimentaire et agrandissement de l''espace', 21, NULL, 1),
(17, 'Aliment Finition', 'Dernière phase d''engraissement lourd', 35, NULL, 1),
(18, 'Période de retrait', 'Arrêt de tout traitement pour éliminer les résidus', 38, NULL, 1),
(19, 'Vente de la bande', 'Pesée finale et enlèvement par les acheteurs', 45, NULL, 1);

-- --- 🐟 ÉTAPES : PISCICULTURE (Élevage ID = 5) ---
INSERT INTO etape_modele (id, titre, description, jour_relatif, culture_id, type_elevage_id) VALUES
(20, 'Mise en eau', 'Désinfection des bacs et fertilisation de l''eau', 0, NULL, 5),
(21, 'Introduction alevins', 'Lancement des sujets et ration anti-stress', 5, NULL, 5),
(22, 'Premier calibrage', 'Tri par taille pour éviter le cannibalisme', 30, NULL, 5),
(23, 'Deuxième calibrage', 'Tri général et augmentation de la taille des granulés', 60, NULL, 5),
(24, 'Contrôle Eau', 'Vérification stricte du pH et renouvellement d''eau', 110, NULL, 5),
(25, 'Pêche finale', 'Tri final et ouverture des ventes au kilo', 170, NULL, 5);

-- --- 🐂 ÉTAPES : BOVINS EMBOUCHE (Élevage ID = 6) ---
INSERT INTO etape_modele (id, titre, description, jour_relatif, culture_id, type_elevage_id) VALUES
(26, 'Arrivée & Quarantaine', 'Déparasitage complet des taurillons maigres', 0, NULL, 6),
(27, 'Vaccination Charbon', 'Injection obligatoire contre le charbon', 7, NULL, 6),
(28, 'Ration Embouche', 'Transition complète vers les blocs à lécher et tourteaux', 15, NULL, 6),
(29, 'Pesée intermédiaire', 'Vérification du gain de poids quotidien', 45, NULL, 6),
(30, 'Vente Boucherie', 'Pesée finale et transfert vers les abattoirs', 90, NULL, 6);
-- ==========================================
-- MISE À JOUR : DÉTAIL INTRANTS CULTURES
-- ==========================================
UPDATE culture SET
    semences_par_hectare = 3.0, prix_semence = 5000,
    npk_par_hectare = 4.0, prix_npk = 18000,
    fientes_par_hectare = 10.0, prix_fientes = 3500,
    autres_charges_par_hectare = 50000,
    niveau_risque_climatique = 'FAIBLE', saisons_deconseillees = NULL
WHERE id = 1; -- Maïs

UPDATE culture SET
    semences_par_hectare = 2.0, prix_semence = 8000,
    npk_par_hectare = 6.0, prix_npk = 18000,
    fientes_par_hectare = 15.0, prix_fientes = 3500,
    autres_charges_par_hectare = 80000,
    niveau_risque_climatique = 'ELEVE', saisons_deconseillees = 'Saison des pluies'
WHERE id = 2; -- Tomate

UPDATE culture SET
    semences_par_hectare = 5.0, prix_semence = 4000,
    npk_par_hectare = 3.0, prix_npk = 18000,
    fientes_par_hectare = 8.0, prix_fientes = 3500,
    autres_charges_par_hectare = 40000,
    niveau_risque_climatique = 'FAIBLE', saisons_deconseillees = NULL
WHERE id = 3; -- Manioc

UPDATE culture SET
    semences_par_hectare = 1.5, prix_semence = 12000,
    npk_par_hectare = 5.0, prix_npk = 18000,
    fientes_par_hectare = 12.0, prix_fientes = 3500,
    autres_charges_par_hectare = 60000,
    niveau_risque_climatique = 'MOYEN', saisons_deconseillees = 'Saison des pluies intense'
WHERE id = 4; -- Piment

-- ==========================================
-- MISE À JOUR : COURBE ALIMENTAIRE ÉLEVAGES
-- ==========================================
UPDATE type_elevage SET
    prix_achat_sujet = 450,
    aliment_demarrage = 0.9, prix_aliment_demarrage = 420,
    aliment_croissance = 2.1, prix_aliment_croissance = 380,
    aliment_finition = 1.5, prix_aliment_finition = 360,
    taux_mortalite_securite = 0.05,
    categorie = 'CHAIR'
WHERE id = 1; -- Poulets de chair

UPDATE type_elevage SET
    prix_achat_sujet = 1800,
    aliment_demarrage = 1.5, prix_aliment_demarrage = 420,
    aliment_croissance = 20.0, prix_aliment_croissance = 360,
    aliment_finition = 0.0, prix_aliment_finition = 0,
    taux_mortalite_securite = 0.08,
    categorie = 'PONDEUSE'
WHERE id = 2; -- Pondeuses

UPDATE type_elevage SET
    prix_achat_sujet = 15000,
    aliment_demarrage = 50.0, prix_aliment_demarrage = 280,
    aliment_croissance = 180.0, prix_aliment_croissance = 260,
    aliment_finition = 80.0, prix_aliment_finition = 240,
    taux_mortalite_securite = 0.03,
    categorie = 'PORC'
WHERE id = 3; -- Porcs

UPDATE type_elevage SET
    prix_achat_sujet = 1200,
    aliment_demarrage = 1.0, prix_aliment_demarrage = 350,
    aliment_croissance = 5.0, prix_aliment_croissance = 320,
    aliment_finition = 2.0, prix_aliment_finition = 300,
    taux_mortalite_securite = 0.04,
    categorie = 'LAPIN'
WHERE id = 4; -- Lapins

-- ==========================================
-- MERCURIALE DES PRIX (MARCHÉ)
-- ==========================================
INSERT OR IGNORE INTO prix_marche (id, produit, marche, prix_min, prix_max, prix_moyen, unite, date_maj, tendance) VALUES
(1, 'Piment rouge', 'Mfoundi Yaoundé', 600, 900, 750, 'KG', date('now'), 'HAUSSE'),
(2, 'Piment rouge', 'Sandaga Douala', 500, 800, 650, 'KG', date('now'), 'STABLE'),
(3, 'Tomate cerise', 'Mfoundi Yaoundé', 350, 500, 425, 'KG', date('now'), 'BAISSE'),
(4, 'Tomate cerise', 'Sandaga Douala', 300, 480, 390, 'KG', date('now'), 'STABLE'),
(5, 'Maïs grain', 'Mfoundi Yaoundé', 180, 250, 215, 'KG', date('now'), 'STABLE'),
(6, 'Maïs grain', 'Marché central Bafoussam', 160, 220, 190, 'KG', date('now'), 'BAISSE'),
(7, 'Manioc blanc', 'Mfoundi Yaoundé', 120, 180, 150, 'KG', date('now'), 'STABLE'),
(8, 'Plantain (régime)', 'Sandaga Douala', 1500, 3000, 2200, 'REGIME', date('now'), 'HAUSSE'),
(9, 'Arachide décortiquée', 'Mfoundi Yaoundé', 900, 1200, 1050, 'KG', date('now'), 'STABLE'),
(10, 'Oignon', 'Sandaga Douala', 400, 700, 550, 'KG', date('now'), 'HAUSSE');

-- ==========================================
-- PARTENAIRES B2B (ANNUAIRE COMPLET)
-- ==========================================
INSERT OR IGNORE INTO partenaire (id, nom, type, telephone, ville, quartier, description) VALUES
(1, 'Agri-Inputs Obala', 'AGRO_DEALER', '+237691000001', 'Obala', 'Marché Central', 'Semences certifiées IRAD, engrais NPK, produits phyto'),
(2, 'Couvoirs du Centre', 'COUVOIR', '+237691000002', 'Yaoundé', 'Nkolbisson', 'Poussins d''un jour Ross 308, Cobb 500 certifiés'),
(3, 'CamCCUL Obala', 'MICROFINANCE', '+237691000003', 'Obala', 'Centre ville', 'Crédit intrants agricoles et financement de campagne'),
(4, 'CCA Yaoundé', 'MICROFINANCE', '+237691000004', 'Yaoundé', 'Bastos', 'Produits financiers agricoles et micro-crédit rural'),
(5, 'Collecteur Mfoundi', 'BAYAM_SELLAM', '+237691000005', 'Yaoundé', 'Mfoundi', 'Achat en gros piment, tomate, oignons — enlèvement sur ferme'),
(6, 'Transagro Douala', 'TRANSPORTEUR', '+237691000006', 'Douala', 'Bonabéri', 'Camions frigorifiques et camionnettes pour produits frais'),
(7, 'Pharmaveto Yaoundé', 'VETERINAIRE', '+237691000007', 'Yaoundé', 'Bastos', 'Vaccins, vitamines, antibiotiques pour volailles et porcs'),
(8, 'Aliments du Centre SARL', 'FOURNISSEUR_ALIMENTS', '+237691000008', 'Yaoundé', 'Mvan', 'Provende démarrage, croissance et finition toutes espèces');

