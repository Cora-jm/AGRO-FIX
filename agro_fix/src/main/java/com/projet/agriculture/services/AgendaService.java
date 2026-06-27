package com.projet.agriculture.services;

import com.projet.agriculture.models.Champ;
import com.projet.agriculture.models.Elevage;
import com.projet.agriculture.models.EtapeModele;
import com.projet.agriculture.models.TachePlanifiee;
import com.projet.agriculture.repositories.EtapeModeleRepository;
import com.projet.agriculture.repositories.TachePlanifieeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor // Lombok génère le constructeur qui injecte automatiquement les repos ci-dessous
public class AgendaService {

    private final EtapeModeleRepository etapeModeleRepository;
    private final TachePlanifieeRepository tachePlanifieeRepository;

    public void genererAgendaPourChamp(Champ champ) {
        List<EtapeModele> etapesTheoriques = etapeModeleRepository.findByCultureId(champ.getCulture().getId());

        for (EtapeModele etape : etapesTheoriques) {
            
            LocalDate dateCalculee = champ.getDateSemis().plusDays(etape.getJourRelatif());

            TachePlanifiee nouvelleTache = new TachePlanifiee();
            nouvelleTache.setTitre(etape.getTitre());
            nouvelleTache.setDatePrevue(dateCalculee);
            nouvelleTache.setStatut(TachePlanifiee.Statut.A_FAIRE); // Ton Enum imbriqué !
            nouvelleTache.setChamp(champ); // On lie la tâche au champ

            tachePlanifieeRepository.save(nouvelleTache);
        }
    }

    public void genererAgendaPourElevage(Elevage elevage) {
        List<EtapeModele> etapesTheoriques = etapeModeleRepository.findByTypeElevageId(elevage.getTypeElevage().getId());

        for (EtapeModele etape : etapesTheoriques) {
            
            LocalDate dateCalculee = elevage.getDateDemarrage().plusDays(etape.getJourRelatif());

            
            TachePlanifiee nouvelleTache = new TachePlanifiee();
            nouvelleTache.setTitre(etape.getTitre());
            nouvelleTache.setDatePrevue(dateCalculee);
            nouvelleTache.setStatut(TachePlanifiee.Statut.A_FAIRE); 
            nouvelleTache.setElevage(elevage); 

            
            tachePlanifieeRepository.save(nouvelleTache);
        }
    }

    /**
 * Modifie la date d'une tâche spécifique (gère le report manuel)
 */
public void reprogrammerTache(Long tacheId, java.time.LocalDate nouvelleDate) {
    if (nouvelleDate.isBefore(java.time.LocalDate.now())) {
        throw new RuntimeException("Impossible de planifier une tâche dans le passé.");
    }

    TachePlanifiee tache = tachePlanifieeRepository.findById(tacheId)
            .orElseThrow(() -> new RuntimeException("Tâche introuvable avec l'ID : " + tacheId));

    tache.setDatePrevue(nouvelleDate);
    tachePlanifieeRepository.save(tache);
}
}