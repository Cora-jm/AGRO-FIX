package com.projet.agriculture.controllers;

import com.projet.agriculture.models.StockMedicament;
import com.projet.agriculture.services.ProvendrieService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/provenderie")
@RequiredArgsConstructor
public class ProvendrieController {

    private final ProvendrieService provendrieService;

    @PostMapping("/medicament")
    public ResponseEntity<StockMedicament> enregistrerMedicament(@RequestBody StockMedicament medicament) {
        return ResponseEntity.ok(provendrieService.enregistrerMedicament(medicament));
    }

    @GetMapping("/elevage/{elevageId}")
    public ResponseEntity<List<StockMedicament>> getMedicamentsParElevage(@PathVariable Long elevageId) {
        return ResponseEntity.ok(provendrieService.getMedicamentsParElevage(elevageId));
    }

    @GetMapping("/elevage/{elevageId}/consommation")
    public ResponseEntity<String> calculerConsommation(@PathVariable Long elevageId) {
        return ResponseEntity.ok(provendrieService.calculerConsommationQuotidienne(elevageId));
    }

    @GetMapping("/utilisateur/{utilisateurId}/alertes-provende")
    public ResponseEntity<List<String>> alertesProvende(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(provendrieService.verifierAlertesProvenderie(utilisateurId));
    }

    @GetMapping("/utilisateur/{utilisateurId}/peremptions")
    public ResponseEntity<List<StockMedicament>> verifierPeremptions(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(provendrieService.verifierPeremptions(utilisateurId));
    }
}
