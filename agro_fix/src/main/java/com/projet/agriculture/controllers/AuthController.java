package com.projet.agriculture.controllers;

import com.projet.agriculture.models.Utilisateur;
import com.projet.agriculture.services.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /** POST /api/auth/inscription — Créer un compte */
    @PostMapping("/inscription")
    public ResponseEntity<Map<String, String>> inscrire(@RequestBody Utilisateur utilisateur) {
        try {
            return ResponseEntity.ok(authService.inscrire(utilisateur));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("erreur", e.getMessage()));
        }
    }

    /** POST /api/auth/connexion — Se connecter */
    @PostMapping("/connexion")
    public ResponseEntity<Map<String, String>> connecter(@RequestParam String email,
                                                          @RequestParam String mdp) {
        try {
            return ResponseEntity.ok(authService.connecter(email, mdp));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("erreur", e.getMessage()));
        }
    }
}
