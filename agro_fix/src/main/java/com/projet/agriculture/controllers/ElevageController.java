package com.projet.agriculture.controllers;

import com.projet.agriculture.models.Elevage;
import com.projet.agriculture.models.TypeElevage;
import com.projet.agriculture.models.Utilisateur;
import com.projet.agriculture.repositories.ElevageRepository;
import com.projet.agriculture.repositories.TypeElevageRepository;
import com.projet.agriculture.repositories.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/elevages")
@RequiredArgsConstructor
public class ElevageController {

    private final ElevageRepository elevageRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final TypeElevageRepository typeElevageRepository;

    @PostMapping("/creer")
    public ResponseEntity<Elevage> creerElevage(
            @RequestParam Long utilisateurId,
            @RequestParam Long typeElevageId,
            @RequestParam String nom,
            @RequestParam Integer quantiteInitiale,
            @RequestParam(required = false) String localisation,
            @RequestParam String dateDemarrage,
            @RequestParam String statut) {

        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        TypeElevage typeElevage = typeElevageRepository.findById(typeElevageId)
                .orElseThrow(() -> new RuntimeException("Type élevage introuvable"));

        Elevage elevage = new Elevage();
        elevage.setNom(nom);
        elevage.setQuantiteInitiale(quantiteInitiale);
        elevage.setLocalisation(localisation);
        elevage.setDateDemarrage(LocalDate.parse(dateDemarrage));
        elevage.setStatut(statut);
        elevage.setUtilisateur(utilisateur);
        elevage.setTypeElevage(typeElevage);

        return ResponseEntity.ok(elevageRepository.save(elevage));
    }

    @GetMapping("/utilisateur/{utilisateurId}")
    public ResponseEntity<List<Elevage>> getElevagesUtilisateur(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(elevageRepository.findByUtilisateurId(utilisateurId));
    }
}