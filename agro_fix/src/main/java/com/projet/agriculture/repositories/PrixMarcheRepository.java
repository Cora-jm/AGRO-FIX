package com.projet.agriculture.repositories;
import com.projet.agriculture.models.PrixMarche;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface PrixMarcheRepository extends JpaRepository<PrixMarche, Long> {
    List<PrixMarche> findByProduitContainingIgnoreCase(String produit);
    List<PrixMarche> findByMarche(String marche);
    List<PrixMarche> findAllByOrderByDateMajDesc();
}
