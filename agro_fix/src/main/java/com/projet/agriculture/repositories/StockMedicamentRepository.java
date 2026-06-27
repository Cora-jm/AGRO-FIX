package com.projet.agriculture.repositories;
import com.projet.agriculture.models.StockMedicament;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
public interface StockMedicamentRepository extends JpaRepository<StockMedicament, Long> {
    List<StockMedicament> findByUtilisateurId(Long utilisateurId);
    List<StockMedicament> findByUtilisateurIdAndDatePeremptionBefore(Long utilisateurId, LocalDate date);
    List<StockMedicament> findByElevageId(Long elevageId);
}
