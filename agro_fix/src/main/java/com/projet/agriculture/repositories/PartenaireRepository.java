package com.projet.agriculture.repositories;

import com.projet.agriculture.models.Partenaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PartenaireRepository extends JpaRepository<Partenaire, Long> {
    // Permet de filtrer l'annuaire par type (ex: afficher uniquement les BAYAM_SELLAM)
    List<Partenaire> findByType(String type);
}