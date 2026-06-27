package com.projet.agriculture.controllers;

import com.projet.agriculture.services.ChatbotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;

    /**
     * POST /api/chatbot/diagnostiquer
     * Body: { "question": "Mes feuilles se recroquevillent...", "historique": [...] }
     */
    @PostMapping("/diagnostiquer")
    public ResponseEntity<Map<String, String>> diagnostiquer(@RequestBody Map<String, Object> body) {
        String question = (String) body.get("question");
        List<Map<String, String>> historique = (List<Map<String, String>>) body.getOrDefault("historique", List.of());
        String reponse = chatbotService.diagnostiquer(question, historique);
        return ResponseEntity.ok(Map.of("reponse", reponse));
    }
}
