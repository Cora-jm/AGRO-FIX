package com.projet.agriculture.models;

import jakarta.persistence.*;
import lombok.*;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class Partenaire {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String type;        // AGRO_DEALER, BAYAM_SELLAM, MICROFINANCE, COUVOIR, TRANSPORTEUR, VETERINAIRE, FOURNISSEUR_ALIMENTS
    private String telephone;   // Lien WhatsApp direct côté front-end
    private String ville;
    private String quartier;
    private String adresse;
    private String description; // Spécialités / services proposés
}
