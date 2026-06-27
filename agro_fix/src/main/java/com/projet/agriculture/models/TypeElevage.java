package com.projet.agriculture.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class TypeElevage {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private Integer cycleEnJours;
    private Double prixAchatSujet;
    private Double coutParUnite;
    private Double prixMoyenVente;
    private Double alimentDemarrage;
    private Double alimentCroissance;
    private Double alimentFinition;
    private Double prixAlimentDemarrage;
    private Double prixAlimentCroissance;
    private Double prixAlimentFinition;
    private Double tauxMortaliteSecurite;
    private String categorie;

    @JsonIgnore
    @OneToMany(mappedBy = "typeElevage", cascade = CascadeType.ALL)
    private List<EtapeModele> etapesModeles;
}