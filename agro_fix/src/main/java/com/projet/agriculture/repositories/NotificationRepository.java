package com.projet.agriculture.repositories;
import com.projet.agriculture.models.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUtilisateurIdAndLuFalseOrderByDateCreationDesc(Long utilisateurId);
    List<Notification> findByUtilisateurIdOrderByDateCreationDesc(Long utilisateurId);
}
