package com.projet.agriculture.services;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SynergieService {

    private final AnnonceRepository annonceRepository;
    private final UtilisateurRepository utilisateurRepository;

    public Annonce publierAnnonce(Long utilisateurId, String titre, String description,
                                   String typeAnnonce, String categorie, Double quantite,
                                   String unite, String ville, Double rayonKm) {
        Utilisateur user = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        Annonce annonce = new Annonce();
        annonce.setUtilisateur(user);
        annonce.setTitre(titre);
        annonce.setDescription(description);
        annonce.setTypeAnnonce(typeAnnonce.toUpperCase());
        annonce.setCategorie(categorie.toUpperCase());
        annonce.setQuantite(quantite);
        annonce.setUnite(unite);
        annonce.setVille(ville);
        annonce.setRayonKm(rayonKm != null ? rayonKm : 20.0);
        annonce.setActive(true);
        annonce.setDateCreation(LocalDateTime.now());
        return annonceRepository.save(annonce);
    }

    /** Annonces de fientes dans la même ville (pour les cultivateurs qui cherchent de l'engrais organique) */
    public List<Annonce> getFientesDisponibles(String ville) {
        return annonceRepository.findByCategorieAndActiveTrue("FIENTES").stream()
                .filter(a -> a.getVille().equalsIgnoreCase(ville) || a.getRayonKm() >= 20)
                .toList();
    }

    /** Annonces de résidus de récolte (pour les éleveurs qui cherchent des matières pour provende) */
    public List<Annonce> getResidusRecolte(String ville) {
        return annonceRepository.findByCategorieAndActiveTrue("RESIDUS_RECOLTE").stream()
                .filter(a -> a.getVille().equalsIgnoreCase(ville) || a.getRayonKm() >= 20)
                .toList();
    }

    public List<Annonce> getToutesAnnoncesActives() {
        return annonceRepository.findByActiveTrue();
    }

    public List<Annonce> getMesAnnonces(Long utilisateurId) {
        return annonceRepository.findByUtilisateurId(utilisateurId);
    }

    public void desactiverAnnonce(Long annonceId) {
        annonceRepository.findById(annonceId).ifPresent(a -> {
            a.setActive(false);
            annonceRepository.save(a);
        });
    }
}
