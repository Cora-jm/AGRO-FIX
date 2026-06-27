package com.projet.agriculture.services;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TransportService {

    private final DemandeTransportRepository demandeTransportRepository;
    private final UtilisateurRepository utilisateurRepository;

    // Tarifs kilométriques estimés (FCFA/km) selon type de véhicule
    private static final Map<String, Double> TARIFS_KM = Map.of(
        "CAMION",           1500.0,
        "CAMIONNETTE",      800.0,
        "MOTO_TRIPORTEUR",  400.0
    );

    // Distances approximatives entre villes camerounaises (km)
    private static final Map<String, Double> DISTANCES = Map.of(
        "Yaoundé-Douala",    250.0, "Douala-Yaoundé",    250.0,
        "Yaoundé-Obala",      60.0, "Obala-Yaoundé",      60.0,
        "Yaoundé-Bafoussam", 270.0, "Bafoussam-Yaoundé", 270.0,
        "Yaoundé-Kribi",     180.0, "Douala-Bafoussam",  240.0
    );

    public DemandeTransport creerDemande(Long utilisateurId, String produit, Double quantite,
                                          String unite, String origine, String destination, String typeVehicule) {
        Utilisateur user = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        double distance = calculerDistance(origine, destination);
        double tarif = TARIFS_KM.getOrDefault(typeVehicule.toUpperCase(), 800.0);
        double fraisManutention = quantite * 50; // 50 FCFA/unité pour la manutention
        double coutEstime = (distance * tarif) + fraisManutention;

        DemandeTransport demande = new DemandeTransport();
        demande.setUtilisateur(user);
        demande.setProduit(produit);
        demande.setQuantite(quantite);
        demande.setUnite(unite);
        demande.setOrigineVille(origine);
        demande.setDestinationVille(destination);
        demande.setDistanceEstimeeKm(distance);
        demande.setCoutEstimeFCFA(coutEstime);
        demande.setTypeVehicule(typeVehicule.toUpperCase());
        demande.setStatut("EN_ATTENTE");
        demande.setDateCreation(LocalDateTime.now());

        return demandeTransportRepository.save(demande);
    }

    public String obtenirDevis(String origine, String destination, Double quantite, String typeVehicule) {
        double distance = calculerDistance(origine, destination);
        double tarif = TARIFS_KM.getOrDefault(typeVehicule.toUpperCase(), 800.0);
        double fraisManut = quantite * 50;
        double total = (distance * tarif) + fraisManut;

        return String.format(
            "🚚 DEVIS TRANSPORT\n" +
            "Trajet : %s → %s\n" +
            "Distance estimée : %.0f km\n" +
            "Véhicule : %s\n" +
            "Frais kilométriques : %,.0f FCFA\n" +
            "Frais de manutention (%.0f unités) : %,.0f FCFA\n" +
            "──────────────────────────\n" +
            "COÛT TOTAL ESTIMÉ : %,.0f FCFA",
            origine, destination, distance, typeVehicule,
            distance * tarif, quantite, fraisManut, total);
    }

    public List<DemandeTransport> getDemandesEnAttente() {
        return demandeTransportRepository.findByStatut("EN_ATTENTE");
    }

    public List<DemandeTransport> getMesDemandes(Long utilisateurId) {
        return demandeTransportRepository.findByUtilisateurIdOrderByDateCreationDesc(utilisateurId);
    }

    public void confirmerTransport(Long demandeId) {
        demandeTransportRepository.findById(demandeId).ifPresent(d -> {
            d.setStatut("CONFIRME");
            demandeTransportRepository.save(d);
        });
    }

    private double calculerDistance(String origine, String destination) {
        String cle = origine + "-" + destination;
        return DISTANCES.getOrDefault(cle, 150.0); // 150 km par défaut si ville inconnue
    }
}
