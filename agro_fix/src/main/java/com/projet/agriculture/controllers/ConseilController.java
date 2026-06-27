package com.projet.agriculture.controllers;

import com.projet.agriculture.services.ConseilService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/conseils")
@RequiredArgsConstructor
public class ConseilController {

    private final ConseilService conseilService;

    /**
     * URL : GET http://localhost:8080/api/conseils/champ/1
     * Récupère la vraie météo de la parcelle et renvoie le conseil de l'IA
     */
    @GetMapping("/champ/{id}")
    public ResponseEntity<String> obtenirConseilChamp(@PathVariable Long id) {
        try {
            String conseil = conseilService.genererConseilPourChamp(id);
            return ResponseEntity.ok(conseil);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * URL : GET http://localhost:8080/api/conseils/elevage/1
     * Récupère la vraie météo du bâtiment et renvoie les consignes de l'IA
     */
    @GetMapping("/elevage/{id}")
    public ResponseEntity<String> obtenirConseilElevage(@PathVariable Long id) {
        try {
            String conseil = conseilService.genererConseilPourElevage(id);
            return ResponseEntity.ok(conseil);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}