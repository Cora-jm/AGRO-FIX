package com.projet.agriculture.repositories;
import com.projet.agriculture.models.MortaliteJournaliere;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface MortaliteJournaliereRepository extends JpaRepository<MortaliteJournaliere, Long> {
    List<MortaliteJournaliere> findByElevageIdOrderByDateDesc(Long elevageId);
}
