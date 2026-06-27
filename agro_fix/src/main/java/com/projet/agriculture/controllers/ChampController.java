package com.projet.agriculture.controllers;

import com.projet.agriculture.models.Champ;
import com.projet.agriculture.models.Culture;
import com.projet.agriculture.models.Utilisateur;
import com.projet.agriculture.repositories.ChampRepository;
import com.projet.agriculture.repositories.UtilisateurRepository;
import com.projet.agriculture.repositories.CultureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/champs")
@RequiredArgsConstructor
public class ChampController {

    private final ChampRepository champRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final CultureRepository cultureRepository;

    @PostMapping("/creer")
public ResponseEntity<?> creerChamp(
        @RequestParam(name = "utilisateurId") Long utilisateurId,
        @RequestParam(name = "cultureId") Long cultureId,
        @RequestParam(name = "nom") String nom,
        @RequestParam(name = "superficie") Double superficie,
        @RequestParam(name = "localisation", required = false) String localisation,
        @RequestParam(name = "dateSemis") String dateSemis,
        @RequestParam(name = "statut") String statut) {

    Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
            .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
    Culture culture = cultureRepository.findById(cultureId)
            .orElseThrow(() -> new RuntimeException("Culture introuvable"));

    Champ champ = new Champ();
    champ.setNom(nom);
    champ.setSuperficie(superficie);
    champ.setLocalisation(localisation);
    champ.setDateSemis(LocalDate.parse(dateSemis));
    champ.setStatut(statut);
    champ.setUtilisateur(utilisateur);
    champ.setCulture(culture);

    return ResponseEntity.ok(champRepository.save(champ));
}

    @GetMapping("/utilisateur/{utilisateurId}")
    public ResponseEntity<List<Champ>> getChampsUtilisateur(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(champRepository.findByUtilisateurId(utilisateurId));
    }
}