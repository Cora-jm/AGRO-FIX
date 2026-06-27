package com.projet.agriculture.repositories;

import com.projet.agriculture.models.Stock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StockRepository extends JpaRepository<Stock, Long> {
    List<Stock> findByUtilisateurId(Long utilisateurId);
    List<Stock> findByUtilisateurIdAndCategorie(Long utilisateurId, String categorie);
}
