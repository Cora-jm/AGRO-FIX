package com.projet.agriculture.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;


import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class DemandeTransport {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String produit;                // Ex: "Piment", "Maïs", "Poulets de chair"
    private Double quantite;
    private String unite;                  // SAC, KG, TETE
    private String origineVille;
    private String destinationVille;
    private Double distanceEstimeeKm;
    private Double coutEstimeFCFA;
    private String statut;                 // EN_ATTENTE, CONFIRME, LIVRE
    private LocalDateTime dateCreation;
    private String typeVehicule;           // CAMION, CAMIONNETTE, MOTO_TRIPORTEUR

   @ManyToOne
@JoinColumn(name = "utilisateur_id")
@JsonIgnoreProperties({"champs", "elevages", "mdp"})
private Utilisateur utilisateur;
}
