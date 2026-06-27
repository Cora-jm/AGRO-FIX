package com.projet.agriculture.repositories;
import com.projet.agriculture.models.TauxPonte;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface TauxPonteRepository extends JpaRepository<TauxPonte, Long> {
    List<TauxPonte> findByElevageIdOrderByDateDesc(Long elevageId);
    TauxPonte findTopByElevageIdOrderByDateDesc(Long elevageId);
}
