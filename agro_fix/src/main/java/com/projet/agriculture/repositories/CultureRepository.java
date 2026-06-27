package com.projet.agriculture.repositories;

import com.projet.agriculture.models.Culture;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CultureRepository extends JpaRepository<Culture, Long> {
    List<Culture> findBySaison(String saison);
}