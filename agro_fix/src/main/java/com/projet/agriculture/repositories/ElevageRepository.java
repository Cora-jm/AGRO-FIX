package com.projet.agriculture.repositories;

import com.projet.agriculture.models.Elevage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ElevageRepository extends JpaRepository<Elevage, Long> {
    // Pour afficher uniquement les élevages de l'agriculteur connecté
    List<Elevage> findByUtilisateurId(Long utilisateurId);
}