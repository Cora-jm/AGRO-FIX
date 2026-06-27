package com.projet.agriculture.models;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import java.time.LocalDate;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Elevage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;               // Ex: "Bande de 500 poussins de Mai"
    private Integer quantiteInitiale; // Nombre de têtes au départ
    private LocalDate dateDemarrage;  // Jour d'arrivée des animaux (déclenche l'agenda)
    private String statut;            // Ex: "DEMARRAGE", "CROISSANCE", "VENTE"
    private String localisation; // Exemple : "Obala", "Soa", "Mfou"
    @ManyToOne
    @JoinColumn(name = "utilisateur_id")
    private Utilisateur utilisateur;  // Le propriétaire du cheptel

    @ManyToOne
    @JoinColumn(name = "type_elevage_id")
    private TypeElevage typeElevage;  // L'espèce choisie
    @JsonIgnore
    @OneToMany(mappedBy = "elevage", cascade = CascadeType.ALL)
    private List<TachePlanifiee> tachesPlanifiees; // Les vaccins et rappels générés pour cette bande
}