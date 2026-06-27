package com.projet.agriculture.models;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class TachePlanifiee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titre;         
    private LocalDate datePrevue; 

    // 1. Tu ajoutes cette annotation indispensable pour JPA
    @Enumerated(EnumType.STRING) 
    private Statut statut; // L'attribut utilise l'enum ci-dessous

    @ManyToOne
    @JoinColumn(name = "champ_id", nullable = true)
    @JsonIgnoreProperties({"tachesPlanifiees", "utilisateur", "culture"})
    private Champ champ;          

    @ManyToOne
    @JoinColumn(name = "elevage_id", nullable = true)
    @JsonIgnoreProperties({"tachesPlanifiees", "utilisateur", "typeElevage"})
    private Elevage elevage;      

    // 2. Tu déclares l'Enum directement ici, au fond de la classe
    public enum Statut {
        A_FAIRE,
        FAIT,
        REPROGRAMME
    }
}