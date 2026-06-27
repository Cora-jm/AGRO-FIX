package com.projet.agriculture.repositories;

import com.projet.agriculture.models.TypeElevage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TypeElevageRepository extends JpaRepository<TypeElevage, Long> {
}