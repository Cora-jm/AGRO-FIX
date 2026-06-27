package com.projet.agriculture.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class SuiviPoids {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Integer semaine;               // Semaine du cycle (1, 2, 3...)
    private Double poidsMoyenObserve;      // En grammes
    private Double poidsMoyenStandard;     // Référence théorique de la race
    private LocalDate dateObservation;
    private String observation;            // Ex: "Sous-poids : déficit nutritionnel probable"

    @ManyToOne
    @JoinColumn(name = "elevage_id")
    private Elevage elevage;
}
