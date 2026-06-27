package com.projet.agriculture.repositories;
import com.projet.agriculture.models.Annonce;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface AnnonceRepository extends JpaRepository<Annonce, Long> {
    List<Annonce> findByCategorieAndActiveTrue(String categorie);
    List<Annonce> findByVilleAndActiveTrue(String ville);
    List<Annonce> findByUtilisateurId(Long utilisateurId);
    List<Annonce> findByActiveTrue();
}
