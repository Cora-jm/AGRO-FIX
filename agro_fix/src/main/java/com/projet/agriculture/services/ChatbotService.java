package com.projet.agriculture.services;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ChatbotService {

    @Value("${anthropic.api.key}")
    private String anthropicApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";

    private static final String SYSTEM_PROMPT =
        "Tu es 'AgroBot', un assistant spécialisé en agriculture tropicale et élevage au Cameroun. " +
        "Tu diagnoses les maladies des plantes et des animaux avec un arbre de décision structuré. " +
        "Règles strictes : " +
        "1. Pose des questions précises et courtes pour affiner le diagnostic (max 2 questions par tour). " +
        "2. Identifie la maladie probable avec son nom français ET son nom scientifique si possible. " +
        "3. Donne 2-3 gestes de PREMIER SECOURS immédiats (isolement, arrêt arrosage, etc.). " +
        "4. Indique le type de traitement recommandé (fongicide, insecticide, antibiotique, etc.). " +
        "5. Termine toujours par : 'Consultez votre agro-dealer local pour le produit adapté.' " +
        "6. Pour les cultures : Maïs, Tomate, Piment, Manioc, Cacao. " +
        "   Maladies clés : Mildiou, Alternariose, Fusariose, Cercosporiose, Mosaïque virale, Pucerons, Chenilles légionnaires. " +
        "7. Pour les animaux : Poulets de chair, Pondeuses, Porcs, Lapins. " +
        "   Maladies clés : Gumboro, Newcastle, Coccidiose, Bronchite infectieuse, Peste porcine africaine. " +
        "8. Réponds toujours en français, de manière simple et pratique pour un agriculteur camerounais.";

    public String diagnostiquer(String question, List<Map<String, String>> historique) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("x-api-key", anthropicApiKey);
        headers.set("anthropic-version", "2023-06-01");
        headers.setContentType(MediaType.APPLICATION_JSON);

        // Construire l'historique de conversation
        List<Map<String, Object>> messages = new ArrayList<>();
        if (historique != null) {
            historique.forEach(msg -> messages.add(Map.of(
                "role", msg.get("role"),
                "content", msg.get("content")
            )));
        }
        messages.add(Map.of("role", "user", "content", question));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", "claude-3-5-sonnet-20241022");
        body.put("max_tokens", 500);
        body.put("system", SYSTEM_PROMPT);
        body.put("messages", messages);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(ANTHROPIC_URL, entity, Map.class);
            List<Map<String, Object>> content = (List<Map<String, Object>>) response.getBody().get("content");
            return (String) content.get(0).get("text");
        } catch (Exception e) {
            return "⚠️ AgroBot indisponible. Décrivez vos symptômes à votre agro-dealer le plus proche.";
        }
    }
}
