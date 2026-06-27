package com.projet.agriculture.controllers;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.*;
import com.projet.agriculture.services.FinanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/finance")
@RequiredArgsConstructor
public class FinanceController {

    private final FinanceService financeService;
    private final CultureRepository cultureRepository;
    private final TypeElevageRepository typeElevageRepository;

    /**
     * POST /api/finance/conseils-champ?superficie=2&cultureId=1&budget=200000
     * Le paramètre budget est optionnel.
     * Si fourni et inférieur au coût calculé → BLOCAGE + suggestion alternative finançable.
     */
    @PostMapping("/conseils-champ")
    public ResponseEntity<String> simulerChamp(
            @RequestParam Double superficie,
            @RequestParam Long cultureId,
            @RequestParam(required = false) Double budget) {

        Culture culture = cultureRepository.findById(cultureId)
                .orElseThrow(() -> new RuntimeException("Culture introuvable"));
        Champ champVirtuel = new Champ();
        champVirtuel.setSuperficie(superficie);
        champVirtuel.setCulture(culture);
        return ResponseEntity.ok(financeService.evaluerEtConseillerChamp(champVirtuel, budget));
    }

    /**
     * POST /api/finance/conseils-elevage?quantiteInitiale=500&typeElevageId=1
     */
    @PostMapping("/conseils-elevage")
    public ResponseEntity<String> simulerElevage(
            @RequestParam Integer quantiteInitiale,
            @RequestParam Long typeElevageId) {

        TypeElevage typeElevage = typeElevageRepository.findById(typeElevageId)
                .orElseThrow(() -> new RuntimeException("Type d'élevage introuvable"));
        Elevage elevageVirtuel = new Elevage();
        elevageVirtuel.setQuantiteInitiale(quantiteInitiale);
        elevageVirtuel.setTypeElevage(typeElevage);
        return ResponseEntity.ok(financeService.evaluerEtConseillerElevage(elevageVirtuel));
    }

    /**
     * GET /api/finance/densite-max?typeElevageId=1&budget=500000
     */
    @GetMapping("/densite-max")
    public ResponseEntity<String> calculerDensiteMax(
            @RequestParam Long typeElevageId,
            @RequestParam Double budget) {
        return ResponseEntity.ok(financeService.calculerDensiteMaxFinancable(typeElevageId, budget));
    }
}
