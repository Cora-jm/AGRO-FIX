package com.projet.agriculture.controllers;

import com.projet.agriculture.models.DemandeTransport;
import com.projet.agriculture.services.TransportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/transport")
@RequiredArgsConstructor
public class TransportController {

    private final TransportService transportService;

    @GetMapping("/devis")
    public ResponseEntity<String> obtenirDevis(@RequestParam String origine,
            @RequestParam String destination, @RequestParam Double quantite,
            @RequestParam(defaultValue = "CAMIONNETTE") String typeVehicule) {
        return ResponseEntity.ok(transportService.obtenirDevis(origine, destination, quantite, typeVehicule));
    }

    @PostMapping("/demande")
    public ResponseEntity<DemandeTransport> creerDemande(
            @RequestParam Long utilisateurId, @RequestParam String produit,
            @RequestParam Double quantite, @RequestParam String unite,
            @RequestParam String origine, @RequestParam String destination,
            @RequestParam(defaultValue = "CAMIONNETTE") String typeVehicule) {
        return ResponseEntity.ok(transportService.creerDemande(utilisateurId, produit, quantite, unite, origine, destination, typeVehicule));
    }

    @GetMapping("/demandes/attente")
    public ResponseEntity<List<DemandeTransport>> getDemandesEnAttente() {
        return ResponseEntity.ok(transportService.getDemandesEnAttente());
    }

    @GetMapping("/demandes/utilisateur/{utilisateurId}")
    public ResponseEntity<List<DemandeTransport>> getMesDemandes(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(transportService.getMesDemandes(utilisateurId));
    }

    @PutMapping("/demandes/{id}/confirmer")
    public ResponseEntity<String> confirmer(@PathVariable Long id) {
        transportService.confirmerTransport(id);
        return ResponseEntity.ok("Transport confirmé.");
    }
}
