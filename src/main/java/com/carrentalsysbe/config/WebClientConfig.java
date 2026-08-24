package com.carrentalsysbe.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

    @Value("${ai.service.base-url}")
    private String aiServiceBaseUrl;

    @Value("${groq.api-url}")
    private String groqApiUrl;

    @Value("${groq.api-key}")
    private String groqApiKey;

    @Value("${ai.service.secret}") 
    private String aiServiceSecret;

    @Primary
    @Bean
    public WebClient webClient() {
        return WebClient.builder()
                .baseUrl(aiServiceBaseUrl)
                .defaultHeader("X-AI-Secret", aiServiceSecret)
                .build();
    }

    @Bean("groqWebClient")
    public WebClient groqWebClient() {
        return WebClient.builder()
                .baseUrl(groqApiUrl)
                .defaultHeader("Authorization", "Bearer " + groqApiKey)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }
}