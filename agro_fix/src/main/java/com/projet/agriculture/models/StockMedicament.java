package com.projet.agriculture.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class StockMedicament {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nom;
    private String type;         // VACCIN, VITAMINE, ANTIBIOTIQUE, ANTIPARASITAIRE
    private Double quantite;
    private String unite;        // DOSE, ML, KG, FLACON
    private LocalDate datePeremption;
    private String maladieCiblee; // Ex: "Gumboro", "Newcastle"

    @ManyToOne
    @JoinColumn(name = "utilisateur_id")
    private Utilisateur utilisateur;

    @ManyToOne
    @JoinColumn(name = "elevage_id", nullable = true)
    private Elevage elevage;
}
