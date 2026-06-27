package com.projet.agriculture.repositories;
import com.projet.agriculture.models.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findByVillageContainingIgnoreCaseOrderByDateCreationDesc(String village);
    List<Post> findByCategorieOrderByDateCreationDesc(String categorie);
    List<Post> findAllByOrderByDateCreationDesc();
}
