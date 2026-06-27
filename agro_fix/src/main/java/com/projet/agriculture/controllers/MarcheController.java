package com.projet.agriculture.controllers;

import com.projet.agriculture.models.PrixMarche;
import com.projet.agriculture.services.MarcheService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/marche")
@RequiredArgsConstructor
public class MarcheController {

    private final MarcheService marcheService;

    @GetMapping("/mercuriale")
    public ResponseEntity<List<PrixMarche>> getMercuriale() {
        return ResponseEntity.ok(marcheService.getMercurialeComplete());
    }

    @GetMapping("/recherche")
    public ResponseEntity<String> comparer(@RequestParam String produit) {
        return ResponseEntity.ok(marcheService.comparerPrixIntermarches(produit));
    }

    @GetMapping("/produit/{produit}")
    public ResponseEntity<List<PrixMarche>> getPrixProduit(@PathVariable String produit) {
        return ResponseEntity.ok(marcheService.rechercherParProduit(produit));
    }

    @GetMapping("/place/{marche}")
    public ResponseEntity<List<PrixMarche>> getPrixParMarche(@PathVariable String marche) {
        return ResponseEntity.ok(marcheService.getPrixParMarche(marche));
    }

    @PostMapping("/prix")
    public ResponseEntity<PrixMarche> mettreAJourPrix(@RequestBody PrixMarche prix) {
        return ResponseEntity.ok(marcheService.mettreAJourPrix(prix));
    }
}
