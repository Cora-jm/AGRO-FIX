package com.projet.agriculture.controllers;

import com.projet.agriculture.models.Partenaire;
import com.projet.agriculture.repositories.PartenaireRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/partenaires")
@RequiredArgsConstructor
public class PartenaireController {

    private final PartenaireRepository partenaireRepository;

    /** GET /api/partenaires — Tous les partenaires */
    @GetMapping
    public ResponseEntity<List<Partenaire>> getTous() {
        return ResponseEntity.ok(partenaireRepository.findAll());
    }

    /** GET /api/partenaires/type/AGRO_DEALER — Filtrer par type */
    @GetMapping("/type/{type}")
    public ResponseEntity<List<Partenaire>> getParType(@PathVariable String type) {
        return ResponseEntity.ok(partenaireRepository.findByType(type.toUpperCase()));
    }

    /** GET /api/partenaires/ville/Yaoundé — Filtrer par ville */
    @GetMapping("/ville/{ville}")
    public ResponseEntity<List<Partenaire>> getParVille(@PathVariable String ville) {
        return ResponseEntity.ok(partenaireRepository.findAll().stream()
                .filter(p -> p.getVille() != null && p.getVille().equalsIgnoreCase(ville))
                .toList());
    }

    /** POST /api/partenaires — Ajouter un partenaire (admin) */
    @PostMapping
    public ResponseEntity<Partenaire> creer(@RequestBody Partenaire partenaire) {
        return ResponseEntity.ok(partenaireRepository.save(partenaire));
    }
}
