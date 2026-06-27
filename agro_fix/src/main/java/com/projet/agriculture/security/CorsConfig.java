package com.projet.agriculture.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

@Configuration
public class CorsConfig {

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();

        // Autorise ton frontend React
        config.addAllowedOrigin("http://localhost:5173");

        // Autorise tous les headers (dont Authorization pour le JWT)
        config.addAllowedHeader("*");

        // Autorise GET, POST, PUT, DELETE
        config.addAllowedMethod("*");

        // Important : permet d'envoyer le header Authorization
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);

        return new CorsFilter(source);
    }
}