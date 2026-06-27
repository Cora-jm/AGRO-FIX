package com.projet.agriculture.models;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class EtapeModele {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titre;         // Ex: "Premier sarclage", "Apport d'engrais NPK"
    private Integer jourRelatif;  // Nombre de jours après le semis (Ex: 14)
    private String description;   // Conseils pratiques sur comment exécuter la tâche

    @ManyToOne
    @JoinColumn(name = "culture_id",nullable=true)
    private Culture culture;      // La culture à laquelle cette étape est rattachée

    @ManyToOne
@JoinColumn(name = "type_elevage_id", nullable = true)
private TypeElevage typeElevage; // L'espèce à laquelle cette étape est rattachée
}
