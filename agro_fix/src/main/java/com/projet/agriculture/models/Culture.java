package com.projet.agriculture.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;
import jakarta.persistence.*;
import lombok.*;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class Culture {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String type;
    private String saison;
    private Integer cycleEnJours;
    private Double coutParHectare;
    private Double rendementEstimeParHectare;
    private Double prixMoyenMarche;
    private Double semencesParHectare;
    private Double prixSemence;
    private Double npkParHectare;
    private Double prixNpk;
    private Double fientesParHectare;
    private Double prixFientes;
    private Double autresChargesParHectare;
    private String niveauRisqueClimatique;
    private String saisonsDeconseillees;

    @JsonIgnore
    @OneToMany(mappedBy = "culture", cascade = CascadeType.ALL)
    private List<EtapeModele> etapesModeles;
}