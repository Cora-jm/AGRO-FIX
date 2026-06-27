package com.projet.agriculture.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class PrixMarche {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String produit;                // Ex: "Piment rouge", "Tomate", "Maïs grain"
    private String marche;                 // Ex: "Mfoundi Yaoundé", "Sandaga Douala"
    private Double prixMin;                // FCFA / unité
    private Double prixMax;
    private Double prixMoyen;
    private String unite;                  // KG, SAC_50KG, CAGEOT
    private LocalDate dateMaj;
    private String tendance;               // HAUSSE, BAISSE, STABLE
}
