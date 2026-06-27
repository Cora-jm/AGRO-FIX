package com.projet.agriculture.repositories;
import com.projet.agriculture.models.Commentaire;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface CommentaireRepository extends JpaRepository<Commentaire, Long> {
    List<Commentaire> findByPostIdOrderByDateCreationAsc(Long postId);
}
