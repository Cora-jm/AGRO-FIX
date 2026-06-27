package com.projet.agriculture.services;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StockService {

    private final StockRepository stockRepository;
    private final ChampRepository champRepository;

    public void consommerStock(Long stockId, Double quantiteAUtiliser) {
        Stock stock = stockRepository.findById(stockId)
                .orElseThrow(() -> new RuntimeException("Stock introuvable"));
        if (stock.getQuantite() < quantiteAUtiliser) {
            throw new RuntimeException("Action impossible : Stock insuffisant pour " + stock.getNom());
        }
        stock.setQuantite(stock.getQuantite() - quantiteAUtiliser);
        stockRepository.save(stock);
    }

    public void ravitaillerStock(Long stockId, Double quantiteAjoutee) {
        Stock stock = stockRepository.findById(stockId)
                .orElseThrow(() -> new RuntimeException("Stock introuvable"));
        stock.setQuantite(stock.getQuantite() + quantiteAjoutee);
        stockRepository.save(stock);
    }

    public List<Stock> recupererAlertesStock(Long utilisateurId) {
        return stockRepository.findByUtilisateurId(utilisateurId).stream()
                .filter(s -> s.getQuantite() <= s.getSeuilAlerte())
                .collect(Collectors.toList());
    }

    /**
     * NOUVEAU : Vérifie si les stocks couvrent la surface d'un champ donné
     */
    public String verifierStockVsChamp(Long champId) {
        Champ champ = champRepository.findById(champId)
                .orElseThrow(() -> new RuntimeException("Champ introuvable"));
        Culture culture = champ.getCulture();
        if (culture == null) return "Aucune culture associée à ce champ.";

        double superficie = champ.getSuperficie();
        Long utilisateurId = champ.getUtilisateur().getId();
        List<Stock> stocks = stockRepository.findByUtilisateurId(utilisateurId);

        // Besoins théoriques pour la surface
        double besoinsNPK      = superficie * safe(culture.getNpkParHectare());
        double besoinsFientes  = superficie * safe(culture.getFientesParHectare());
        double besoinsSemences = superficie * safe(culture.getSemencesParHectare());

        // Trouver les stocks par catégorie
        double stockNPK      = stocks.stream().filter(s -> "ENGRAIS".equals(s.getCategorie())).mapToDouble(Stock::getQuantite).sum();
        double stockFientes  = stocks.stream().filter(s -> "FIENTES".equals(s.getCategorie())).mapToDouble(Stock::getQuantite).sum();
        double stockSemences = stocks.stream().filter(s -> "SEMENCE".equals(s.getCategorie())).mapToDouble(Stock::getQuantite).sum();

        StringBuilder rapport = new StringBuilder();
        rapport.append(String.format("=== VÉRIFICATION STOCK vs CHAMP (%.2f ha de %s) ===\n", superficie, culture.getNom()));

        rapport.append(verifierItem("NPK", stockNPK, besoinsNPK, "sacs"));
        rapport.append(verifierItem("Fientes", stockFientes, besoinsFientes, "sacs"));
        rapport.append(verifierItem("Semences", stockSemences, besoinsSemences, "unités"));

        return rapport.toString();
    }

    private String verifierItem(String nom, double dispo, double besoin, String unite) {
        if (besoin <= 0) return "";
        double manque = besoin - dispo;
        if (manque > 0) {
            return String.format("❌ %s : Vous avez %.0f %s — besoin %.0f. Il vous manque %.0f %s.\n",
                    nom, dispo, unite, besoin, manque, unite);
        }
        return String.format("✅ %s : Stock suffisant (%.0f/%,.0f %s).\n", nom, dispo, besoin, unite);
    }

    /**
     * NOUVEAU : Génère une fiche conseil de stockage post-récolte
     */
    public String genererFicheConseilStockage(Long stockId) {
        Stock stock = stockRepository.findById(stockId)
                .orElseThrow(() -> new RuntimeException("Stock introuvable"));
        String nom = stock.getNom().toLowerCase();

        if (nom.contains("maïs") || nom.contains("mais")) {
            return "📦 FICHE STOCKAGE — " + stock.getNom() + "\n" +
                   "1. Sécher les épis à l'air libre 7-10 jours avant égrenage.\n" +
                   "2. Utiliser des sacs hermétiques (PICS ou triple ensachage).\n" +
                   "3. Appliquer un produit anti-charançon (ex: K-Othrine) avant fermeture.\n" +
                   "4. Stocker en lieu sec, aéré, surélevé du sol (palettes).\n" +
                   "5. Inspecter toutes les 2 semaines. Durée max recommandée : 6 mois.";
        }
        if (nom.contains("piment")) {
            return "📦 FICHE STOCKAGE — " + stock.getNom() + "\n" +
                   "1. Sécher au soleil 3-5 jours jusqu'à teneur en eau < 12%.\n" +
                   "2. Conserver en sacs aérés, jamais en plastique fermé (moisissures).\n" +
                   "3. Éviter l'humidité — stocker sur grillage surélevé.\n" +
                   "4. Vendre rapidement : durée optimale < 3 semaines frais, 3 mois sec.";
        }
        if (nom.contains("tomate")) {
            return "📦 FICHE STOCKAGE — " + stock.getNom() + "\n" +
                   "1. Ne pas laver avant stockage (favorise la pourriture).\n" +
                   "2. Stocker à l'ombre, en couche unique sur paille.\n" +
                   "3. Commercialiser sous 5 jours après récolte (denrée périssable).\n" +
                   "4. Pour prolonger : transformation en purée ou vente anticipée aux collecteurs.";
        }
        if (nom.contains("manioc") || nom.contains("igname")) {
            return "📦 FICHE STOCKAGE — " + stock.getNom() + "\n" +
                   "1. Laisser cicatriser les tubercules 2 jours à l'air après récolte.\n" +
                   "2. Stocker en meule recouverte de feuilles ou en fosse sèche.\n" +
                   "3. Éviter la lumière directe et l'humidité excessive.\n" +
                   "4. Durée max en frais : 3-4 semaines. Préférer la transformation (farine, bâton).";
        }
        // Conseil générique
        return "📦 FICHE STOCKAGE — " + stock.getNom() + "\n" +
               "1. Sécher le produit à l'air libre avant stockage.\n" +
               "2. Stocker en lieu sec, ombragé et ventilé.\n" +
               "3. Surélever les sacs du sol (palettes ou bois).\n" +
               "4. Inspecter régulièrement pour détecter moisissures et ravageurs.\n" +
               "5. Contacter votre agro-dealer local pour les traitements adaptés.";
    }

    private double safe(Double val) { return val != null ? val : 0.0; }
}
