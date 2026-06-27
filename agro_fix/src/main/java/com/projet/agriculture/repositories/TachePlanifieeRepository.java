package com.projet.agriculture.repositories;

import com.projet.agriculture.models.TachePlanifiee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TachePlanifieeRepository extends JpaRepository<TachePlanifiee, Long> {
    // Récupère toutes les tâches de l'agenda liées aux champs d'un utilisateur
    List<TachePlanifiee> findByChampUtilisateurId(Long utilisateurId);
    
    // Récupère toutes les tâches de l'agenda liées aux élevages d'un utilisateur
    List<TachePlanifiee> findByElevageUtilisateurId(Long utilisateurId);
}