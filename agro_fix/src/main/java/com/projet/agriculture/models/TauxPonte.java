package com.projet.agriculture.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class TauxPonte {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private LocalDate date;
    private Integer nombreOeufsCollectes;
    private Integer nombrePoules;
    private Double tauxPonteCalcule;       // nombreOeufs / nombrePoules * 100
    private String alerte;                 // Null si normal, message si chute détectée

    @ManyToOne
    @JoinColumn(name = "elevage_id")
    private Elevage elevage;
}
