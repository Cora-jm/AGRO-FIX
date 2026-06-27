package com.projet.agriculture.models;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class Notification {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String message;
    private String type;        // STOCK, METEO, AGENDA, SANTE
    private boolean lu;
    private LocalDateTime dateCreation;

    
@ManyToOne
@JoinColumn(name = "utilisateur_id")
@JsonIgnoreProperties({"champs", "elevages", "mdp"})
private Utilisateur utilisateur;
}
