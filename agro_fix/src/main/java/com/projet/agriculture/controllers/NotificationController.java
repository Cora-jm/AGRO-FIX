package com.projet.agriculture.controllers;

import com.projet.agriculture.models.Notification;
import com.projet.agriculture.services.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/{utilisateurId}")
    public ResponseEntity<List<Notification>> getToutesNotifications(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(notificationService.getToutesNotifications(utilisateurId));
    }

    @GetMapping("/{utilisateurId}/non-lues")
    public ResponseEntity<List<Notification>> getNonLues(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(notificationService.getNonLues(utilisateurId));
    }

    @PutMapping("/{notifId}/lire")
    public ResponseEntity<String> marquerLue(@PathVariable Long notifId) {
        notificationService.marquerCommeLue(notifId);
        return ResponseEntity.ok("Notification marquée comme lue.");
    }

    @PutMapping("/utilisateur/{utilisateurId}/lire-toutes")
    public ResponseEntity<String> marquerToutesLues(@PathVariable Long utilisateurId) {
        notificationService.marquerToutesCommeLues(utilisateurId);
        return ResponseEntity.ok("Toutes les notifications marquées comme lues.");
    }
}
