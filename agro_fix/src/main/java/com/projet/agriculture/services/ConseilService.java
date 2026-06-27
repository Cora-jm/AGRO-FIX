package com.projet.agriculture.services;

import com.projet.agriculture.models.Champ;
import com.projet.agriculture.models.Elevage;
import com.projet.agriculture.repositories.ChampRepository;
import com.projet.agriculture.repositories.ElevageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ConseilService {

    private final ChampRepository champRepository;
    private final ElevageRepository elevageRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${anthropic.api.key}")
    private String anthropicApiKey;

    @Value("${weather.api.key}")
    private String weatherApiKey;

    private static final String ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";

    /**
     * Génère un conseil pour un champ basé sur la VRAIE météo locale
     */
    public String genererConseilPourChamp(Long champId) {
        Champ champ = champRepository.findById(champId)
                .orElseThrow(() -> new RuntimeException("Champ introuvable"));

        // 1. Récupération de la vraie météo (ex: champ.getLocalisation() renvoie "Obala")
        String meteoReelle = obtenirMeteoLocale(champ.getLocalisation());

        // 2. Construction du prompt enrichi
        String prompt = String.format(
            "Agis en expert agronome. Donne un conseil d'action court (max 2 sentences) pour la situation suivante : " +
            "Culture : %s. Ville : %s. Météo actuelle : %s. " +
            "Si la météo actuelle présente un risque pour les cultures (lessivage, gel, sécheresse), " +
            "indique clairement à l'agriculteur s'il doit reporter ses tâches d'engrais ou de traitement.",
            champ.getCulture().getNom(), champ.getLocalisation(), meteoReelle
        );

        return appelerAnthropic(prompt);
    }

    public String genererConseilPourElevage(Long elevageId) {
        Elevage elevage = elevageRepository.findById(elevageId)
                .orElseThrow(() -> new RuntimeException("Élevage introuvable"));

        String meteoReelle = obtenirMeteoLocale(elevage.getLocalisation());

        String prompt = String.format(
            "Agis en expert vétérinaire. Donne un conseil d'urgence court (max 2 sentences) pour la situation suivante : " +
            "Élevage : %s. Effectif : %d têtes. Ville : %s. Météo actuelle : %s. " +
            "Donne les consignes de ventilation, d'hydratation ou d'alimentation adaptées à ce climat.",
            elevage.getTypeElevage().getNom(), elevage.getQuantiteInitiale(), elevage.getLocalisation(), meteoReelle
        );

        return appelerAnthropic(prompt);
    }

    /**
     * Interroge OpenWeatherMap pour obtenir la température et la description du ciel
     */
    private String obtenirMeteoLocale(String ville) {
        String url = String.format(
            "https://api.openweathermap.org/data/2.5/weather?q=%s&appid=%s&units=metric&lang=fr", 
            ville, weatherApiKey
        );

        try {
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            Map<String, Object> body = response.getBody();

            // Extraction de la description (ex: "forte pluie")
            List<Map<String, Object>> weatherList = (List<Map<String, Object>>) body.get("weather");
            String description = (String) weatherList.get(0).get("description");

            // Extraction de la température (ex: 28.5)
            Map<String, Object> main = (Map<String, Object>) body.get("main");
            Number temp = (Number) main.get("temp");

            return String.format("%.1f°C, %s", temp.doubleValue(), description);
        } catch (Exception e) {
            // Sécurité : si l'API météo coupe, on ne bloque pas l'application
            return "Données météo indisponibles pour le moment";
        }
    }

    /**
     * Appel HTTP à Claude (Anthropic)
     */
    private String appelerAnthropic(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("x-api-key", anthropicApiKey);
        headers.set("anthropic-version", "2023-06-01");
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
            "model", "claude-3-5-sonnet-20241022",
            "max_tokens", 150,
            "messages", List.of(Map.of("role", "user", "content", prompt))
        );

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(ANTHROPIC_URL, entity, Map.class);
            List<Map<String, Object>> content = (List<Map<String, Object>>) response.getBody().get("content");
            return (String) content.get(0).get("text");
        } catch (Exception e) {
            return "⚠️ IA indisponible. Conseil générique : Surveillez vos parcelles face aux aléas climatiques.";
        }
    }
}