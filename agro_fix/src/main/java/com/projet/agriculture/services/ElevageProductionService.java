package com.projet.agriculture.services;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ElevageProductionService {

    private final ElevageRepository elevageRepository;
    private final SuiviPoidsRepository suiviPoidsRepository;
    private final MortaliteJournaliereRepository mortaliteRepository;
    private final TauxPonteRepository tauxPonteRepository;
    private final NotificationService notificationService;

    // ---- MODULE PESÉE ----
    public SuiviPoids enregistrerPesee(Long elevageId, Integer semaine, Double poidsMoyenObserve) {
        Elevage elevage = elevageRepository.findById(elevageId)
                .orElseThrow(() -> new RuntimeException("Élevage introuvable"));

        // Poids standard théorique selon l'espèce et la semaine (données zootechniques)
        double poidsStandard = calculerPoidsStandard(elevage.getTypeElevage(), semaine);

        SuiviPoids suivi = new SuiviPoids();
        suivi.setElevage(elevage);
        suivi.setSemaine(semaine);
        suivi.setPoidsMoyenObserve(poidsMoyenObserve);
        suivi.setPoidsMoyenStandard(poidsStandard);
        suivi.setDateObservation(LocalDate.now());

        double ecart = poidsMoyenObserve - poidsStandard;
        double pourcentage = poidsStandard > 0 ? (ecart / poidsStandard) * 100 : 0;

        if (pourcentage < -10) {
            String msg = String.format("⚠️ Semaine %d : Vos %s sont en SOUS-POIDS (%.0fg observé vs %.0fg standard, écart: %.1f%%). " +
                "Vérifiez le rationnement alimentaire et la densité du bâtiment.",
                semaine, elevage.getTypeElevage().getNom(), poidsMoyenObserve, poidsStandard, pourcentage);
            suivi.setObservation(msg);
            notificationService.creerNotification(elevage.getUtilisateur(), msg, "SANTE");
        } else if (pourcentage > 10) {
            suivi.setObservation(String.format("✅ Excellente croissance ! +%.1f%% au-dessus du standard.", pourcentage));
        } else {
            suivi.setObservation(String.format("✅ Croissance normale (%.1f%% vs standard).", pourcentage));
        }
        return suiviPoidsRepository.save(suivi);
    }

    public List<SuiviPoids> getCourbeCroissance(Long elevageId) {
        return suiviPoidsRepository.findByElevageIdOrderBySemaineAsc(elevageId);
    }

    // ---- MODULE MORTALITÉ ----
    public MortaliteJournaliere enregistrerMortalite(Long elevageId, Integer nombreMorts, String cause) {
        Elevage elevage = elevageRepository.findById(elevageId)
                .orElseThrow(() -> new RuntimeException("Élevage introuvable"));

        // Calcul effectif vivant
        List<MortaliteJournaliere> historique = mortaliteRepository.findByElevageIdOrderByDateDesc(elevageId);
        int effectifActuel = historique.isEmpty()
                ? elevage.getQuantiteInitiale()
                : historique.get(0).getEffectifVivantApres();

        int effectifApres = Math.max(0, effectifActuel - nombreMorts);
        double tauxCumulMortalite = ((elevage.getQuantiteInitiale() - effectifApres) * 100.0) / elevage.getQuantiteInitiale();

        MortaliteJournaliere mortalite = new MortaliteJournaliere();
        mortalite.setElevage(elevage);
        mortalite.setDate(LocalDate.now());
        mortalite.setNombreMorts(nombreMorts);
        mortalite.setCause(cause);
        mortalite.setEffectifVivantApres(effectifApres);

        // Alerte si taux anormal
        double tauxSecurite = safe(elevage.getTypeElevage().getTauxMortaliteSecurite()) * 100;
        if (tauxCumulMortalite > tauxSecurite * 1.5) {
            String alerte = String.format("🚨 ALERTE SANITAIRE : Taux de mortalité cumulé (%.1f%%) dépasse le seuil de sécurité (%.1f%%). " +
                "Isolez les bêtes malades et contactez un vétérinaire immédiatement !", tauxCumulMortalite, tauxSecurite);
            notificationService.creerNotification(elevage.getUtilisateur(), alerte, "SANTE");
        }
        return mortaliteRepository.save(mortalite);
    }

    public List<MortaliteJournaliere> getHistoriqueMortalite(Long elevageId) {
        return mortaliteRepository.findByElevageIdOrderByDateDesc(elevageId);
    }

    // ---- MODULE TAUX DE PONTE (Pondeuses uniquement) ----
    public TauxPonte enregistrerPonte(Long elevageId, Integer nombreOeufs, Integer nombrePoules) {
        Elevage elevage = elevageRepository.findById(elevageId)
                .orElseThrow(() -> new RuntimeException("Élevage introuvable"));

        double taux = (double) nombreOeufs / nombrePoules * 100;
        String alerte = null;

        // Vérifier chute brutale par rapport à la veille
        TauxPonte dernier = tauxPonteRepository.findTopByElevageIdOrderByDateDesc(elevageId);
        if (dernier != null && dernier.getTauxPonteCalcule() - taux > 10) {
            alerte = String.format("🚨 CHUTE DE PONTE DÉTECTÉE : %.1f%% hier → %.1f%% aujourd'hui (chute de %.1f points). " +
                "Vérifiez : stress thermique, manque d'eau, qualité de l'aliment ou maladie en incubation.",
                dernier.getTauxPonteCalcule(), taux, dernier.getTauxPonteCalcule() - taux);
            notificationService.creerNotification(elevage.getUtilisateur(), alerte, "SANTE");
        }

        TauxPonte tp = new TauxPonte();
        tp.setElevage(elevage);
        tp.setDate(LocalDate.now());
        tp.setNombreOeufsCollectes(nombreOeufs);
        tp.setNombrePoules(nombrePoules);
        tp.setTauxPonteCalcule(taux);
        tp.setAlerte(alerte);
        return tauxPonteRepository.save(tp);
    }

    public List<TauxPonte> getHistoriquePonte(Long elevageId) {
        return tauxPonteRepository.findByElevageIdOrderByDateDesc(elevageId);
    }

    // ---- CALCUL POIDS STANDARD (données zootechniques réelles) ----
    private double calculerPoidsStandard(TypeElevage type, int semaine) {
        if (type == null) return 0;
        String nom = type.getNom().toLowerCase();
        // Courbes simplifiées (g/tête)
        if (nom.contains("poulet") || nom.contains("chair")) {
            return switch (semaine) { case 1->180; case 2->450; case 3->900; case 4->1450; case 5->1950; case 6->2400; default->2400; };
        }
        if (nom.contains("porc") || nom.contains("porc")) {
            return switch (semaine) { case 1->2500; case 2->4000; case 4->8000; case 8->20000; case 12->35000; default->35000; };
        }
        if (nom.contains("lapin")) {
            return switch (semaine) { case 1->300; case 2->500; case 4->900; case 8->2000; default->2500; };
        }
        return semaine * 200.0; // Valeur par défaut
    }

    private double safe(Double val) { return val != null ? val : 0.0; }
}
