package com.projet.agriculture.repositories;
import com.projet.agriculture.models.DemandeTransport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface DemandeTransportRepository extends JpaRepository<DemandeTransport, Long> {
    List<DemandeTransport> findByUtilisateurIdOrderByDateCreationDesc(Long utilisateurId);
    List<DemandeTransport> findByStatut(String statut);
}
