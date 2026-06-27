package com.projet.agriculture.services;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public void creerNotification(Utilisateur utilisateur, String message, String type) {
        if (utilisateur == null) return;
        Notification notif = new Notification();
        notif.setUtilisateur(utilisateur);
        notif.setMessage(message);
        notif.setType(type);
        notif.setLu(false);
        notif.setDateCreation(LocalDateTime.now());
        notificationRepository.save(notif);
    }

    public List<Notification> getNonLues(Long utilisateurId) {
        return notificationRepository.findByUtilisateurIdAndLuFalseOrderByDateCreationDesc(utilisateurId);
    }

    public List<Notification> getToutesNotifications(Long utilisateurId) {
        return notificationRepository.findByUtilisateurIdOrderByDateCreationDesc(utilisateurId);
    }

    public void marquerCommeLue(Long notifId) {
        notificationRepository.findById(notifId).ifPresent(n -> {
            n.setLu(true);
            notificationRepository.save(n);
        });
    }

    public void marquerToutesCommeLues(Long utilisateurId) {
        notificationRepository.findByUtilisateurIdAndLuFalseOrderByDateCreationDesc(utilisateurId)
                .forEach(n -> { n.setLu(true); notificationRepository.save(n); });
    }
}
