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
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;


@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Stock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;           // Ex: "Engrais NPK 20-10-10", "Sacs de Maïs", "Provende Démarrage"
    private String categorie;     // Ex: "SEMENCE", "ENGRAIS", "RECOLTE", "PROVENDE"
    private Double quantite;
    private String unite;         // Ex: "SAC", "KG", "TONNE", "LITRE"
    private Double seuilAlerte;   // Quantité minimale avant de déclencher l'alerte stock faible

    @ManyToOne
    @JoinColumn(name = "utilisateur_id")
    @JsonIgnoreProperties({"champs", "elevages", "mdp"})
    private Utilisateur utilisateur; // Le propriétaire du stock
}