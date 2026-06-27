package com.projet.agriculture.services;

import com.projet.agriculture.models.PrixMarche;
import com.projet.agriculture.repositories.PrixMarcheRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MarcheService {

    private final PrixMarcheRepository prixMarcheRepository;

    public List<PrixMarche> getMercurialeComplete() {
        return prixMarcheRepository.findAllByOrderByDateMajDesc();
    }

    public List<PrixMarche> rechercherParProduit(String produit) {
        return prixMarcheRepository.findByProduitContainingIgnoreCase(produit);
    }

    public List<PrixMarche> getPrixParMarche(String marche) {
        return prixMarcheRepository.findByMarche(marche);
    }

    public PrixMarche mettreAJourPrix(PrixMarche prix) {
        return prixMarcheRepository.save(prix);
    }

    public String comparerPrixIntermarches(String produit) {
        List<PrixMarche> resultats = prixMarcheRepository.findByProduitContainingIgnoreCase(produit);
        if (resultats.isEmpty()) return "Aucun prix trouvé pour ce produit.";

        PrixMarche meilleur = resultats.stream()
                .max((a, b) -> Double.compare(a.getPrixMoyen(), b.getPrixMoyen()))
                .orElse(null);
        PrixMarche moinsCher = resultats.stream()
                .min((a, b) -> Double.compare(a.getPrixMoyen(), b.getPrixMoyen()))
                .orElse(null);

        StringBuilder sb = new StringBuilder();
        sb.append("=== MERCURIALE : ").append(produit.toUpperCase()).append(" ===\n");
        resultats.forEach(p -> sb.append(String.format(
            "📍 %s : %,.0f – %,.0f FCFA/%s (%s)\n",
            p.getMarche(), p.getPrixMin(), p.getPrixMax(), p.getUnite(), p.getTendance())));
        if (meilleur != null)
            sb.append(String.format("\n💰 Meilleur prix : %s (%,.0f FCFA)\n", meilleur.getMarche(), meilleur.getPrixMoyen()));
        if (moinsCher != null && !moinsCher.getMarche().equals(meilleur != null ? meilleur.getMarche() : ""))
            sb.append(String.format("💸 Prix le plus bas : %s (%,.0f FCFA)\n", moinsCher.getMarche(), moinsCher.getPrixMoyen()));

        return sb.toString();
    }
}
