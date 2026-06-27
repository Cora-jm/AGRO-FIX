package com.projet.agriculture.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Annonce {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titre;
    private String description;
    private String typeAnnonce;
    private String categorie;
    private Double quantite;
    private String unite;
    private String ville;
    private Double rayonKm;
    private boolean active;
    private LocalDateTime dateCreation;

    @ManyToOne
    @JoinColumn(name = "utilisateur_id")
    @JsonIgnoreProperties({"champs", "elevages", "mdp"})
    private Utilisateur utilisateur;
}