package com.projet.agriculture.scheduler;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.*;
import com.projet.agriculture.services.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class AlerteScheduler {

    private final StockRepository stockRepository;
    private final ElevageRepository elevageRepository;
    private final TachePlanifieeRepository tachePlanifieeRepository;
    private final StockMedicamentRepository stockMedicamentRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final NotificationService notificationService;
    private final ProvendrieService provendrieService;

    /** Vérification stocks intrants et provende — toutes les heures */
    @Scheduled(cron = "0 0 * * * *")
    public void verifierAlerteStocks() {
        log.info("[SCHEDULER] Vérification des stocks faibles...");

        // 1. Alertes stocks intrants végétaux (NPK, semences, phytosanitaires)
        stockRepository.findAll().stream()
            .filter(s -> s.getQuantite() <= s.getSeuilAlerte() && s.getUtilisateur() != null)
            .forEach(s -> {
                String msg = String.format(
                    "⚠️ STOCK FAIBLE : '%s' — Il vous reste %.0f %s (seuil : %.0f). " +
                    "Commandez rapidement chez votre agro-dealer.",
                    s.getNom(), s.getQuantite(), s.getUnite(), s.getSeuilAlerte());
                notificationService.creerNotification(s.getUtilisateur(), msg, "STOCK");
            });

        // 2. Alertes provende critique (stock < besoin 3 jours) — pour chaque utilisateur
        utilisateurRepository.findAll().forEach(user -> {
            try {
                provendrieService.verifierAlertesProvenderie(user.getId());
            } catch (Exception e) {
                log.warn("[SCHEDULER] Erreur vérification provende utilisateur {}: {}", user.getId(), e.getMessage());
            }
        });
    }

    /** Rappels tâches du jour — chaque matin à 6h00 */
    @Scheduled(cron = "0 0 6 * * *")
    public void rappelTachesDuJour() {
        log.info("[SCHEDULER] Rappel des tâches du jour...");
        LocalDate aujourdhui = LocalDate.now();
        tachePlanifieeRepository.findAll().stream()
            .filter(t -> t.getDatePrevue().equals(aujourdhui)
                    && TachePlanifiee.Statut.A_FAIRE.equals(t.getStatut()))
            .forEach(t -> {
                Utilisateur user = t.getChamp() != null
                    ? t.getChamp().getUtilisateur()
                    : (t.getElevage() != null ? t.getElevage().getUtilisateur() : null);
                if (user != null) {
                    String msg = String.format(
                        "📅 RAPPEL AGENDA : La tâche '%s' est prévue aujourd'hui (%s). " +
                        "Consultez votre itinéraire pour les instructions détaillées.",
                        t.getTitre(), aujourdhui);
                    notificationService.creerNotification(user, msg, "AGENDA");
                }
            });
    }

    /** Vérification péremptions vaccins/vitamines — chaque dimanche à 8h00 */
    @Scheduled(cron = "0 0 8 * * SUN")
    public void verifierPeremptions() {
        log.info("[SCHEDULER] Vérification des péremptions...");
        LocalDate seuilAlerte = LocalDate.now().plusDays(14);
        stockMedicamentRepository.findAll().stream()
            .filter(m -> m.getDatePeremption() != null && m.getDatePeremption().isBefore(seuilAlerte))
            .forEach(m -> {
                if (m.getElevage() != null && m.getElevage().getUtilisateur() != null) {
                    long jours = LocalDate.now().until(m.getDatePeremption()).getDays();
                    String msg = String.format(
                        "💊 PÉREMPTION IMMINENTE : '%s' expire dans %d jours (%s). " +
                        "Utilisez-le avant ou commandez un renouvellement.",
                        m.getNom(), jours, m.getDatePeremption());
                    notificationService.creerNotification(m.getElevage().getUtilisateur(), msg, "SANTE");
                }
            });
    }
}
