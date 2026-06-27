package com.projet.agriculture.controllers;

import com.projet.agriculture.models.Annonce;
import com.projet.agriculture.services.SynergieService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/synergie")
@RequiredArgsConstructor
public class SynergieController {

    private final SynergieService synergieService;

    @PostMapping("/annonce")
    public ResponseEntity<Annonce> publierAnnonce(
            @RequestParam Long utilisateurId, @RequestParam String titre,
            @RequestParam String description, @RequestParam String typeAnnonce,
            @RequestParam String categorie, @RequestParam Double quantite,
            @RequestParam String unite, @RequestParam String ville,
            @RequestParam(required = false, defaultValue = "20") Double rayonKm) {
        return ResponseEntity.ok(synergieService.publierAnnonce(utilisateurId, titre, description,
                typeAnnonce, categorie, quantite, unite, ville, rayonKm));
    }

    @GetMapping("/fientes")
    public ResponseEntity<List<Annonce>> getFientes(@RequestParam String ville) {
        return ResponseEntity.ok(synergieService.getFientesDisponibles(ville));
    }

    @GetMapping("/residus")
    public ResponseEntity<List<Annonce>> getResidus(@RequestParam String ville) {
        return ResponseEntity.ok(synergieService.getResidusRecolte(ville));
    }

    @GetMapping("/annonces")
    public ResponseEntity<List<Annonce>> getToutesAnnonces() {
        return ResponseEntity.ok(synergieService.getToutesAnnoncesActives());
    }

    @GetMapping("/annonces/utilisateur/{utilisateurId}")
    public ResponseEntity<List<Annonce>> getMesAnnonces(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(synergieService.getMesAnnonces(utilisateurId));
    }

    @DeleteMapping("/annonce/{id}")
    public ResponseEntity<String> desactiver(@PathVariable Long id) {
        synergieService.desactiverAnnonce(id);
        return ResponseEntity.ok("Annonce désactivée.");
    }
}
