package com.projet.agriculture.services;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProvendrieService {

    private final StockMedicamentRepository stockMedicamentRepository;
    private final ElevageRepository elevageRepository;
    private final StockRepository stockRepository;
    private final NotificationService notificationService;

    public StockMedicament enregistrerMedicament(StockMedicament medicament) {
        return stockMedicamentRepository.save(medicament);
    }

    public List<StockMedicament> getMedicamentsParElevage(Long elevageId) {
        return stockMedicamentRepository.findByElevageId(elevageId);
    }

    /**
     * Calcule la consommation quotidienne de provende (croissance exponentielle avec l'âge)
     */
    public String calculerConsommationQuotidienne(Long elevageId) {
        Elevage elevage = elevageRepository.findById(elevageId)
                .orElseThrow(() -> new RuntimeException("Élevage introuvable"));

        int joursDepuisDemarrage = elevage.getDateDemarrage() != null
                ? (int) elevage.getDateDemarrage().until(LocalDate.now()).getDays()
                : 0;
        int semaine = (joursDepuisDemarrage / 7) + 1;
        TypeElevage type = elevage.getTypeElevage();

        double consommationParTete = calculerConsommationJournaliere(type, semaine);
        int effectif = elevage.getQuantiteInitiale();
        double consommationTotaleJourKg = (effectif * consommationParTete) / 1000;
        double consommation3JoursKg = consommationTotaleJourKg * 3;

        // Vérification contre le stock réel de provende (CORRECTION POINT 2)
        double stockProvendeKg = getStockProvendeDisponibleKg(elevage.getUtilisateur().getId());
        String alerteStock = "";
        if (stockProvendeKg < consommation3JoursKg) {
            double manqueKg = consommation3JoursKg - stockProvendeKg;
            alerteStock = String.format(
                "\n\n🚨 ALERTE CRITIQUE — RUPTURE IMMINENTE\n" +
                "Stock de provende disponible : %.1f kg\n" +
                "Besoin des 3 prochains jours : %.1f kg\n" +
                "Déficit : %.1f kg\n" +
                "⚠️ Commandez immédiatement chez votre fournisseur d'aliments. " +
                "Une rupture stoppe la croissance et compromet toute la bande !",
                stockProvendeKg, consommation3JoursKg, manqueKg);

            // Notification persistante en base
            notificationService.creerNotification(
                elevage.getUtilisateur(),
                String.format("🚨 PROVENDE INSUFFISANTE pour '%s' : stock %.1f kg < besoin 3j (%.1f kg). Commandez maintenant !",
                    elevage.getNom(), stockProvendeKg, consommation3JoursKg),
                "STOCK");
        }

        return String.format(
            "📊 CONSOMMATION PROVENDE — %s (Semaine %d)\n" +
            "Effectif : %d têtes\n" +
            "Consommation/tête/jour : %.0f g\n" +
            "Consommation totale/jour : %.1f kg\n" +
            "Besoin 3 prochains jours : %.1f kg\n" +
            "Stock provende disponible : %.1f kg",
            type.getNom(), semaine, effectif,
            consommationParTete, consommationTotaleJourKg,
            consommation3JoursKg, stockProvendeKg) + alerteStock;
    }

    /**
     * CORRIGÉ : Vérifie TOUS les élevages d'un utilisateur et compare au stock réel de provende.
     * Déclenche une notification critique si stock < besoin 3 jours.
     */
    public List<String> verifierAlertesProvenderie(Long utilisateurId) {
        List<Elevage> elevages = elevageRepository.findByUtilisateurId(utilisateurId);
        double stockProvendeKgTotal = getStockProvendeDisponibleKg(utilisateurId);
        List<String> rapports = new ArrayList<>();

        for (Elevage elevage : elevages) {
            int joursDepuis = elevage.getDateDemarrage() != null
                    ? (int) elevage.getDateDemarrage().until(LocalDate.now()).getDays() : 0;
            int semaine = (joursDepuis / 7) + 1;

            double consomJ = (elevage.getQuantiteInitiale()
                    * calculerConsommationJournaliere(elevage.getTypeElevage(), semaine)) / 1000;
            double besoin3J = consomJ * 3;

            String statut;
            if (stockProvendeKgTotal < besoin3J) {
                double manque = besoin3J - stockProvendeKgTotal;
                statut = String.format(
                    "🚨 CRITIQUE — Élevage '%s' : stock %.1f kg / besoin 3j %.1f kg (déficit %.1f kg) → Notification envoyée",
                    elevage.getNom(), stockProvendeKgTotal, besoin3J, manque);

                // Notification persistante
                notificationService.creerNotification(
                    elevage.getUtilisateur(),
                    String.format("🚨 RUPTURE PROVENDE imminente pour '%s'. " +
                        "Stock : %.1f kg. Besoin 3 jours : %.1f kg. Commandez immédiatement !",
                        elevage.getNom(), stockProvendeKgTotal, besoin3J),
                    "STOCK");

            } else if (stockProvendeKgTotal < besoin3J * 1.5) {
                statut = String.format(
                    "⚠️ FAIBLE — Élevage '%s' : stock %.1f kg / besoin 3j %.1f kg (réserve < 50%%)",
                    elevage.getNom(), stockProvendeKgTotal, besoin3J);
            } else {
                statut = String.format(
                    "✅ OK — Élevage '%s' : stock %.1f kg / besoin 3j %.1f kg",
                    elevage.getNom(), stockProvendeKgTotal, besoin3J);
            }
            rapports.add(statut);
        }
        return rapports;
    }

    /**
     * Vérifie les vaccins/vitamines proches de la péremption (< 30 jours)
     */
    public List<StockMedicament> verifierPeremptions(Long utilisateurId) {
        LocalDate seuilAlerte = LocalDate.now().plusDays(30);
        List<StockMedicament> expires = stockMedicamentRepository
                .findByUtilisateurIdAndDatePeremptionBefore(utilisateurId, seuilAlerte);

        expires.forEach(med -> {
            long jours = LocalDate.now().until(med.getDatePeremption()).getDays();
            String msg = String.format("⚠️ PÉREMPTION : '%s' expire dans %d jours (%s). " +
                "Utilisez-le avant cette date ou commandez un nouveau stock.",
                med.getNom(), jours, med.getDatePeremption());
            if (med.getElevage() != null && med.getElevage().getUtilisateur() != null) {
                notificationService.creerNotification(med.getElevage().getUtilisateur(), msg, "SANTE");
            }
        });
        return expires;
    }

    // ---- MÉTHODES PRIVÉES ----

    /**
     * Retourne le total de provende disponible en kg pour un utilisateur
     * en cumulant les stocks de catégorie PROVENDE
     */
    private double getStockProvendeDisponibleKg(Long utilisateurId) {
        return stockRepository.findByUtilisateurId(utilisateurId).stream()
                .filter(s -> "PROVENDE".equalsIgnoreCase(s.getCategorie()))
                .mapToDouble(s -> {
                    // Conversion en kg selon l'unité
                    if ("SAC".equalsIgnoreCase(s.getUnite())) return s.getQuantite() * 25; // 1 sac = 25 kg
                    if ("TONNE".equalsIgnoreCase(s.getUnite())) return s.getQuantite() * 1000;
                    return s.getQuantite(); // KG par défaut
                })
                .sum();
    }

    private double calculerConsommationJournaliere(TypeElevage type, int semaine) {
        if (type == null) return 80;
        String nom = type.getNom().toLowerCase();
        if (nom.contains("poulet") || nom.contains("chair")) {
            return switch (semaine) { case 1->13; case 2->30; case 3->60; case 4->90; case 5->120; case 6->140; default->140; };
        }
        if (nom.contains("pondeuse")) { return 110; }
        if (nom.contains("porc")) {
            return switch (semaine) { case 1->200; case 2->350; case 4->700; default->1500; };
        }
        if (nom.contains("lapin")) {
            return switch (semaine) { case 1->50; case 2->80; case 4->120; default->150; };
        }
        return 80;
    }
}
