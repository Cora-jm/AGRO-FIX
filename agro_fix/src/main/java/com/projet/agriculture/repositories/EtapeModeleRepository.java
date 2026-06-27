package com.projet.agriculture.repositories;

import com.projet.agriculture.models.EtapeModele;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EtapeModeleRepository extends JpaRepository<EtapeModele, Long> {
    // Permet de récupérer l'itinéraire technique d'une culture spécifique
    List<EtapeModele> findByCultureId(Long cultureId);
    List<EtapeModele> findByTypeElevageId(Long typeElevageId);
}