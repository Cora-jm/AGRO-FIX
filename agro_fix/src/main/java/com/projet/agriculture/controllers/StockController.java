package com.projet.agriculture.controllers;

import com.projet.agriculture.models.Stock;
import com.projet.agriculture.repositories.StockRepository;
import com.projet.agriculture.services.StockService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/stocks")
@RequiredArgsConstructor
public class StockController {

    private final StockService stockService;
    private final StockRepository stockRepository;

    @PostMapping("/creer")
    public ResponseEntity<Stock> creerStock(@RequestBody Stock stock) {
        return ResponseEntity.ok(stockRepository.save(stock));
    }

    // Ajouter dans StockController.java
@GetMapping("/utilisateur/{utilisateurId}")
public ResponseEntity<List<Stock>> getStocksUtilisateur(@PathVariable Long utilisateurId) {
    return ResponseEntity.ok(stockRepository.findByUtilisateurId(utilisateurId));
}

    @PutMapping("/{id}/consommer")
    public ResponseEntity<String> consommerIntrant(@PathVariable Long id, @RequestParam Double quantite) {
        try { stockService.consommerStock(id, quantite); return ResponseEntity.ok("Stock mis à jour."); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/{id}/ravitailler")
    public ResponseEntity<String> ravitaillerIntrant(@PathVariable Long id, @RequestParam Double quantite) {
        stockService.ravitaillerStock(id, quantite);
        return ResponseEntity.ok("Stock ravitaillé avec succès.");
    }

    @GetMapping("/alertes/{utilisateurId}")
    public ResponseEntity<List<Stock>> obtenirAlertes(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(stockService.recupererAlertesStock(utilisateurId));
    }

    /** GET /api/stocks/verification-champ/1 — Stock vs Surface du champ (NOUVEAU) */
    @GetMapping("/verification-champ/{champId}")
    public ResponseEntity<String> verifierStockVsChamp(@PathVariable Long champId) {
        try { return ResponseEntity.ok(stockService.verifierStockVsChamp(champId)); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    /** GET /api/stocks/1/fiche-stockage — Fiche conseil post-récolte (NOUVEAU) */
    @GetMapping("/{stockId}/fiche-stockage")
    public ResponseEntity<String> ficheStockage(@PathVariable Long stockId) {
        try { return ResponseEntity.ok(stockService.genererFicheConseilStockage(stockId)); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }
}
