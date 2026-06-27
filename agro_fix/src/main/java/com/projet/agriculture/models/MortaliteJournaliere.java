package com.projet.agriculture.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class MortaliteJournaliere {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private LocalDate date;
    private Integer nombreMorts;
    private String cause;                  // Ex: "Indéterminée", "Coccidiose suspectée", "Stress thermique"
    private Integer effectifVivantApres;   // Mis à jour automatiquement

    @ManyToOne
    @JoinColumn(name = "elevage_id")
    private Elevage elevage;
}
