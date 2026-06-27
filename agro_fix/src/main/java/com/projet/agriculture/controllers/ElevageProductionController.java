package com.projet.agriculture.controllers;

import com.projet.agriculture.models.*;
import com.projet.agriculture.services.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/elevage-production")
@RequiredArgsConstructor
public class ElevageProductionController {

    private final ElevageProductionService elevageProductionService;

    @PostMapping("/{elevageId}/pesee")
    public ResponseEntity<SuiviPoids> enregistrerPesee(@PathVariable Long elevageId,
            @RequestParam Integer semaine, @RequestParam Double poidsMoyenObserve) {
        return ResponseEntity.ok(elevageProductionService.enregistrerPesee(elevageId, semaine, poidsMoyenObserve));
    }

    @GetMapping("/{elevageId}/courbe-croissance")
    public ResponseEntity<List<SuiviPoids>> getCourbeCroissance(@PathVariable Long elevageId) {
        return ResponseEntity.ok(elevageProductionService.getCourbeCroissance(elevageId));
    }

    @PostMapping("/{elevageId}/mortalite")
    public ResponseEntity<MortaliteJournaliere> enregistrerMortalite(@PathVariable Long elevageId,
            @RequestParam Integer nombreMorts, @RequestParam(required = false, defaultValue = "Indéterminée") String cause) {
        return ResponseEntity.ok(elevageProductionService.enregistrerMortalite(elevageId, nombreMorts, cause));
    }

    @GetMapping("/{elevageId}/mortalite")
    public ResponseEntity<List<MortaliteJournaliere>> getHistoriqueMortalite(@PathVariable Long elevageId) {
        return ResponseEntity.ok(elevageProductionService.getHistoriqueMortalite(elevageId));
    }

    @PostMapping("/{elevageId}/ponte")
    public ResponseEntity<TauxPonte> enregistrerPonte(@PathVariable Long elevageId,
            @RequestParam Integer nombreOeufs, @RequestParam Integer nombrePoules) {
        return ResponseEntity.ok(elevageProductionService.enregistrerPonte(elevageId, nombreOeufs, nombrePoules));
    }

    @GetMapping("/{elevageId}/ponte")
    public ResponseEntity<List<TauxPonte>> getHistoriquePonte(@PathVariable Long elevageId) {
        return ResponseEntity.ok(elevageProductionService.getHistoriquePonte(elevageId));
    }
}
