package com.projet.agriculture.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity @Data @AllArgsConstructor @NoArgsConstructor
public class Commentaire {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String contenu;
    private LocalDateTime dateCreation;

    @ManyToOne
@JoinColumn(name = "post_id")
@JsonIgnoreProperties({"commentaires", "utilisateur"})
private Post post;

@ManyToOne
@JoinColumn(name = "utilisateur_id")
@JsonIgnoreProperties({"champs", "elevages", "mdp"})
private Utilisateur utilisateur;
}
