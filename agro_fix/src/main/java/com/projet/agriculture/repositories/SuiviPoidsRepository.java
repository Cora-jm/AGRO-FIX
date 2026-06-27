package com.projet.agriculture.repositories;
import com.projet.agriculture.models.SuiviPoids;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface SuiviPoidsRepository extends JpaRepository<SuiviPoids, Long> {
    List<SuiviPoids> findByElevageIdOrderBySemaineAsc(Long elevageId);
}
