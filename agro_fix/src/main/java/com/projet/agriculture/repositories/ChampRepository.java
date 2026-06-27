package com.projet.agriculture.repositories;

import com.projet.agriculture.models.Champ;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChampRepository extends JpaRepository<Champ, Long> {
    List<Champ> findByUtilisateurId(Long utilisateurId);
    
}