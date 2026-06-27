package com.projet.agriculture.services;

import com.projet.agriculture.models.Utilisateur;
import com.projet.agriculture.repositories.UtilisateurRepository;
import com.projet.agriculture.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public Map<String, String> inscrire(Utilisateur utilisateur) {
        if (utilisateurRepository.existsByEmail(utilisateur.getEmail())) {
            throw new RuntimeException("Un compte avec cet email existe déjà.");
        }
        utilisateur.setMdp(passwordEncoder.encode(utilisateur.getMdp()));
        utilisateur.setRole("ROLE_USER");
        utilisateurRepository.save(utilisateur);
        String token = jwtUtil.genererToken(utilisateur.getEmail());
        return Map.of("token", token, "message", "Compte créé avec succès !");
    }

    public Map<String, String> connecter(String email, String mdp) {
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, mdp)
            );
        } catch (BadCredentialsException e) {
            throw new RuntimeException("Email ou mot de passe incorrect.");
        }
        String token = jwtUtil.genererToken(email);
        Utilisateur user = utilisateurRepository.findByEmail(email).orElseThrow();
        return Map.of("token", token, "nom", user.getNom(), "userId", String.valueOf(user.getId()));
    }
}
