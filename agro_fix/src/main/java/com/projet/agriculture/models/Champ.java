package com.projet.agriculture.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Champ {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private Double superficie;
    private LocalDate dateSemis;
    private String statut;
    private String localisation;

    @ManyToOne
    @JoinColumn(name = "utilisateur_id")
    @JsonIgnoreProperties({"champs", "elevages", "mdp"})
    private Utilisateur utilisateur;

    @ManyToOne
    @JoinColumn(name = "culture_id")
    @JsonIgnoreProperties({"champs"})
    private Culture culture;

    @JsonIgnore
    @OneToMany(mappedBy = "champ", cascade = CascadeType.ALL)
    private List<TachePlanifiee> tachesPlanifiees;
}