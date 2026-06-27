package com.projet.agriculture.controllers;

import com.projet.agriculture.models.Champ;
import com.projet.agriculture.models.Elevage;
import com.projet.agriculture.models.TachePlanifiee;
import com.projet.agriculture.repositories.ChampRepository;
import com.projet.agriculture.repositories.ElevageRepository;
import com.projet.agriculture.repositories.TachePlanifieeRepository;
import com.projet.agriculture.services.AgendaService;
import lombok.RequiredArgsConstructor;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/agenda")
@RequiredArgsConstructor
public class AgendaController 
{
    private final AgendaService agendaService;
    private final ChampRepository champRepository;
    private final ElevageRepository elevageRepository;
    private final TachePlanifieeRepository tachePlanifieeRepository; // ← AJOUTER

    @PostMapping("/generer/champ/{id}")
    public ResponseEntity<String> genererAgenda(@PathVariable Long id) {
        Champ champ = champRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Champ introuvable"));
        agendaService.genererAgendaPourChamp(champ);
        return ResponseEntity.ok("L'agenda de votre campagne a été généré avec succès !");
    }  

    @PutMapping("/taches/{tacheId}/marquer-fait")
public ResponseEntity<String> marquerFait(@PathVariable Long tacheId) {
    TachePlanifiee tache = tachePlanifieeRepository.findById(tacheId)
            .orElseThrow(() -> new RuntimeException("Tâche introuvable"));
    tache.setStatut(TachePlanifiee.Statut.FAIT);
    tachePlanifieeRepository.save(tache);
    return ResponseEntity.ok("Tâche marquée comme faite.");
}

    @PostMapping("/generer/elevage/{id}")
    public ResponseEntity<String> genererAgendaElevage(@PathVariable Long id) {
        Elevage elevage = elevageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Élevage introuvable"));
        agendaService.genererAgendaPourElevage(elevage);
        return ResponseEntity.ok("L'agenda de votre bande d'élevage a été généré avec succès !");
    }

    // ← AJOUTER CES DEUX MÉTHODES
    @GetMapping("/utilisateur/{userId}/champs")
    public ResponseEntity<List<TachePlanifiee>> getTachesChamps(@PathVariable Long userId) {
        return ResponseEntity.ok(tachePlanifieeRepository.findByChampUtilisateurId(userId));
    }

    @GetMapping("/utilisateur/{userId}/elevages")
    public ResponseEntity<List<TachePlanifiee>> getTachesElevages(@PathVariable Long userId) {
        return ResponseEntity.ok(tachePlanifieeRepository.findByElevageUtilisateurId(userId));
    }

    @PutMapping("/taches/{tacheId}/reprogrammer")
    public ResponseEntity<String> reprogrammerTache(
            @PathVariable Long tacheId, 
            @RequestParam LocalDate nouvelleDate) {
        try {
            agendaService.reprogrammerTache(tacheId, nouvelleDate);
            return ResponseEntity.ok("La tâche a été reprogrammée avec succès au " + nouvelleDate);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}