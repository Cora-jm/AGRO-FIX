package com.projet.agriculture.services;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FinanceService {

    private final CultureRepository cultureRepository;
    private final TypeElevageRepository typeElevageRepository;

    /**
     * COMPLET : Crash Test Cultures avec détail intrants + Pivot Prédictif climatique + vérification budget
     */
    public String evaluerEtConseillerChamp(Champ champ, Double budgetDisponible) {
        Culture actuelle = champ.getCulture();
        double superficie = champ.getSuperficie();

        // 1. Détail des intrants par type
        double coutSemences  = superficie * safe(actuelle.getSemencesParHectare()) * safe(actuelle.getPrixSemence());
        double coutNPK       = superficie * safe(actuelle.getNpkParHectare()) * safe(actuelle.getPrixNpk());
        double coutFientes   = superficie * safe(actuelle.getFientesParHectare()) * safe(actuelle.getPrixFientes());
        double autresCharges = superficie * safe(actuelle.getAutresChargesParHectare());
        double coutTotal     = coutSemences + coutNPK + coutFientes + autresCharges;

        // 2. Rendement et marge
        double revenuBrut    = superficie * safe(actuelle.getRendementEstimeParHectare()) * safe(actuelle.getPrixMoyenMarche());
        double margeActuelle = revenuBrut - coutTotal;

        // 3. Vérification budget insuffisant (NOUVEAU)
        String alerteBudget = "";
        if (budgetDisponible != null && budgetDisponible < coutTotal) {
            double manque = coutTotal - budgetDisponible;
            alerteBudget = String.format(
                "\n\n⛔ BLOCAGE PIVOT PRÉDICTIF — BUDGET INSUFFISANT\n" +
                "Votre budget disponible : %,.0f FCFA\n" +
                "Coût réel de la campagne : %,.0f FCFA\n" +
                "Déficit : %,.0f FCFA\n" +
                "⚠️ Cette campagne ne peut pas démarrer dans ces conditions. " +
                "Consultez un partenaire microfinance (CamCCUL, CCA) ou choisissez une culture alternative ci-dessous.",
                budgetDisponible, coutTotal, manque);
        }

        // 4. Pivot Prédictif : vérification risque climatique
        String alerteRisque = "";
        String saisonsDeconseillees = actuelle.getSaisonsDeconseillees();
        String niveauRisque = actuelle.getNiveauRisqueClimatique();
        if ("ELEVE".equals(niveauRisque) && saisonsDeconseillees != null && !saisonsDeconseillees.isBlank()) {
            alerteRisque = "\n⛔ ALERTE PIVOT PRÉDICTIF : Risque ÉLEVÉ détecté pour cette culture " +
                "en période '" + saisonsDeconseillees + "'. " +
                "Cette campagne est fortement déconseillée. Choisissez une culture alternative ci-dessous.";
        } else if ("MOYEN".equals(niveauRisque)) {
            alerteRisque = "\n⚠️ Risque MODÉRÉ. Soyez vigilant et prévoyez des mesures préventives.";
        }

        // 5. Recherche de la meilleure alternative (déclenchée si budget insuffisant OU risque ELEVE)
        boolean pivotNecessaire = !alerteBudget.isEmpty() || "ELEVE".equals(niveauRisque);
        List<Culture> alternatives = cultureRepository.findBySaison(actuelle.getSaison());
        Culture meilleureOption = actuelle;
        double meilleureMarge = margeActuelle;
        Culture cultureLaMoinsChereFinancable = null;
        double coutMinAlternative = Double.MAX_VALUE;

        for (Culture alt : alternatives) {
            if (alt.getId().equals(actuelle.getId())) continue;
            double coutAlt = superficie * safe(alt.getCoutParHectare());
            double margeAlt = (superficie * safe(alt.getRendementEstimeParHectare()) * safe(alt.getPrixMoyenMarche())) - coutAlt;
            if (margeAlt > meilleureMarge) { meilleureMarge = margeAlt; meilleureOption = alt; }
            // Chercher la moins chère finançable si budget insuffisant
            if (budgetDisponible != null && coutAlt <= budgetDisponible && coutAlt < coutMinAlternative) {
                coutMinAlternative = coutAlt;
                cultureLaMoinsChereFinancable = alt;
            }
        }

        // 6. Construction du rapport complet
        StringBuilder rapport = new StringBuilder();
        rapport.append("=== CRASH TEST FINANCIER — ").append(actuelle.getNom()).append(" ===\n");
        rapport.append(String.format("Surface : %.2f ha\n", superficie));
        rapport.append(String.format("Semences      : %.0f boîtes → %,.0f FCFA\n",
                superficie * safe(actuelle.getSemencesParHectare()), coutSemences));
        rapport.append(String.format("Engrais NPK   : %.0f sacs  → %,.0f FCFA\n",
                superficie * safe(actuelle.getNpkParHectare()), coutNPK));
        rapport.append(String.format("Fientes       : %.0f sacs  → %,.0f FCFA\n",
                superficie * safe(actuelle.getFientesParHectare()), coutFientes));
        rapport.append(String.format("Autres charges: %,.0f FCFA\n", autresCharges));
        rapport.append("─────────────────────────────\n");
        rapport.append(String.format("Investissement total : %,.0f FCFA\n", coutTotal));
        rapport.append(String.format("Revenu brut attendu : %,.0f FCFA\n", revenuBrut));
        rapport.append(String.format("MARGE NETTE         : %,.0f FCFA\n", margeActuelle));
        rapport.append(alerteBudget);
        rapport.append(alerteRisque);

        // Suggestion alternative si budget insuffisant
        if (budgetDisponible != null && cultureLaMoinsChereFinancable != null) {
            double coutAlt = superficie * safe(cultureLaMoinsChereFinancable.getCoutParHectare());
            double margeAlt = (superficie * safe(cultureLaMoinsChereFinancable.getRendementEstimeParHectare())
                    * safe(cultureLaMoinsChereFinancable.getPrixMoyenMarche())) - coutAlt;
            rapport.append(String.format(
                "\n✅ ALTERNATIVE FINANÇABLE : '%s' ne coûte que %,.0f FCFA pour %.1f ha. " +
                "Marge estimée : %,.0f FCFA.",
                cultureLaMoinsChereFinancable.getNom(), coutAlt, superficie, margeAlt));
        } else if (!meilleureOption.getId().equals(actuelle.getId())) {
            rapport.append(String.format(
                "\n💡 PIVOT PRÉDICTIF : La culture '%s' serait plus rentable ce trimestre. " +
                "Gain supplémentaire estimé : %,.0f FCFA.",
                meilleureOption.getNom(), meilleureMarge - margeActuelle));
        } else if (alerteBudget.isEmpty() && !pivotNecessaire) {
            rapport.append("\n✅ Votre choix de culture est optimal pour cette saison.");
        }

        return rapport.toString();
    }

    /**
     * Surcharge sans budget (rétrocompatibilité)
     */
    public String evaluerEtConseillerChamp(Champ champ) {
        return evaluerEtConseillerChamp(champ, null);
    }

    /**
     * COMPLET : Crash Test Élevage avec courbe alimentaire + taux de mortalité + Pivot de Densité
     */
    public String evaluerEtConseillerElevage(Elevage elevage) {
        TypeElevage actuel = elevage.getTypeElevage();
        int quantite = elevage.getQuantiteInitiale();

        double tauxMort  = safe(actuel.getTauxMortaliteSecurite());
        int tetesSurvivent = (int) Math.round(quantite * (1 - tauxMort));

        double coutAchat = quantite * safe(actuel.getPrixAchatSujet());

        double coutAlimDemarr = quantite * safe(actuel.getAlimentDemarrage()) * safe(actuel.getPrixAlimentDemarrage());
        double coutAlimCrois  = quantite * safe(actuel.getAlimentCroissance()) * safe(actuel.getPrixAlimentCroissance());
        double coutAlimFini   = quantite * safe(actuel.getAlimentFinition()) * safe(actuel.getPrixAlimentFinition());
        double coutAlimTotal  = coutAlimDemarr + coutAlimCrois + coutAlimFini;

        double coutVeto = quantite * safe(actuel.getCoutParUnite()) - (coutAchat + coutAlimTotal);
        if (coutVeto < 0) coutVeto = quantite * 200;

        double coutTotal        = coutAchat + coutAlimTotal + Math.max(coutVeto, 0);
        double revenuBrut       = tetesSurvivent * safe(actuel.getPrixMoyenVente());
        double margeActuelle    = revenuBrut - coutTotal;
        double coutRevientSujet = tetesSurvivent > 0 ? coutTotal / tetesSurvivent : 0;

        List<TypeElevage> alternatives = typeElevageRepository.findAll();
        TypeElevage meilleurType = actuel;
        double meilleureMarge = margeActuelle;
        for (TypeElevage alt : alternatives) {
            if (alt.getId().equals(actuel.getId())) continue;
            double cAlt = quantite * safe(alt.getCoutParUnite());
            int surAlt  = (int) Math.round(quantite * (1 - safe(alt.getTauxMortaliteSecurite())));
            double mAlt = (surAlt * safe(alt.getPrixMoyenVente())) - cAlt;
            if (mAlt > meilleureMarge) { meilleureMarge = mAlt; meilleurType = alt; }
        }

        StringBuilder rapport = new StringBuilder();
        rapport.append("=== CRASH TEST FINANCIER — ").append(actuel.getNom()).append(" ===\n");
        rapport.append(String.format("Effectif de départ : %d têtes\n", quantite));
        rapport.append(String.format("Taux mortalité sécurité : %.0f%% → %d survivants attendus\n", tauxMort*100, tetesSurvivent));
        rapport.append("─────────────────────────────\n");
        rapport.append(String.format("Achat sujets      : %,.0f FCFA\n", coutAchat));
        rapport.append(String.format("Aliment Démarrage : %,.0f FCFA (%.1f kg/tête)\n", coutAlimDemarr, safe(actuel.getAlimentDemarrage())));
        rapport.append(String.format("Aliment Croissance: %,.0f FCFA (%.1f kg/tête)\n", coutAlimCrois, safe(actuel.getAlimentCroissance())));
        rapport.append(String.format("Aliment Finition  : %,.0f FCFA (%.1f kg/tête)\n", coutAlimFini, safe(actuel.getAlimentFinition())));
        rapport.append(String.format("Frais vétérinaires: %,.0f FCFA\n", Math.max(coutVeto, 0)));
        rapport.append("─────────────────────────────\n");
        rapport.append(String.format("Investissement total : %,.0f FCFA\n", coutTotal));
        rapport.append(String.format("Revenu brut attendu  : %,.0f FCFA\n", revenuBrut));
        rapport.append(String.format("MARGE NETTE          : %,.0f FCFA\n", margeActuelle));
        rapport.append(String.format("Coût de revient/tête : %,.0f FCFA\n", coutRevientSujet));

        if (!meilleurType.getId().equals(actuel.getId())) {
            rapport.append(String.format(
                "\n💡 PIVOT DE PERFORMANCE : L'élevage '%s' serait plus rentable. " +
                "Gain supplémentaire estimé : %,.0f FCFA.",
                meilleurType.getNom(), meilleureMarge - margeActuelle));
        } else {
            rapport.append("\n✅ Votre choix d'élevage est le plus rentable de notre catalogue.");
        }
        return rapport.toString();
    }

    /**
     * Calcule le nombre max de têtes finançables avec un budget donné
     */
    public String calculerDensiteMaxFinancable(Long typeElevageId, Double budget) {
        TypeElevage type = typeElevageRepository.findById(typeElevageId)
                .orElseThrow(() -> new RuntimeException("Type d'élevage introuvable"));
        double coutParTete = safe(type.getCoutParUnite());
        if (coutParTete <= 0) return "Données insuffisantes pour calculer la densité.";

        int maxTetes = (int) Math.floor(budget / coutParTete);
        int avecMortalite = (int) Math.round(maxTetes * (1 - safe(type.getTauxMortaliteSecurite())));
        double margeEstimee = (avecMortalite * safe(type.getPrixMoyenVente())) - budget;

        return String.format(
            "⚖️ AJUSTEMENT DE DENSITÉ\nAvec un budget de %,.0f FCFA, vous pouvez élever " +
            "au maximum %d têtes de %s.\nSurvivants attendus : %d | Marge estimée : %,.0f FCFA.",
            budget, maxTetes, type.getNom(), avecMortalite, margeEstimee);
    }

    private double safe(Double val) { return val != null ? val : 0.0; }
}
