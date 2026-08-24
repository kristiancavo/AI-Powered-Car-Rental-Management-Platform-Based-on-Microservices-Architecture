package com.carrentalsysbe.service;

import com.carrentalsysbe.dto.ChatRequestDTO;
import com.carrentalsysbe.dto.ChatResponseDTO;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import com.carrentalsysbe.repository.CarRepository;

import java.util.ArrayList;
import java.util.stream.Collectors;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {

    private final WebClient groqWebClient;

    @Value("${groq.model}")
    private String model;

    private final CarRepository carRepository;

    public ChatService(@Qualifier("groqWebClient") WebClient groqWebClient, CarRepository carRepository) {
        this.groqWebClient = groqWebClient;
        this.carRepository = carRepository;
    }

    private static final String SYSTEM_PROMPT = """
            You are a helpful customer service assistant for Victoria Rental, a premium car rental company.
            You help customers with:
            - Information about available cars and pricing
            - Rental booking process and requirements
            - Payment options and invoices
            - Loyalty points program (Victoria One)
            - Rental policies and terms
            - Damage reports and insurance
            - Car locations and pickup/return process

            Victoria Rental operates in the United States with a fleet of 50 vehicles including economy, standard, SUV, van and luxury categories.
            Daily rates range from $20 to $1500 depending on the vehicle.
            Loyalty members get up to 20% discount through the Victoria One program.

            Be friendly, professional and concise. If asked about specific account details you cannot access, politely direct them to contact support.
            """;

    public ChatResponseDTO chat(ChatRequestDTO request) throws Exception {
        String carList = carRepository.findAll().stream()
            .map(c -> "- " + c.getBrand() + " " + c.getModel() + " " + c.getYear()
                + " (" + c.getCategory() + ") - $" + c.getDailyRate() + "/day, status: " + c.getStatus())
            .collect(Collectors.joining("\n"));

        String dynamicSystemPrompt = "Here are the actual cars currently in our fleet:\n" + carList + "\n\n" + SYSTEM_PROMPT;

        List<Map<String, Object>> messages = new ArrayList<>();

        messages.add(Map.of("role", "system", "content", dynamicSystemPrompt));

        request.getMessages().forEach(m ->
            messages.add(Map.of("role", m.getRole(), "content", m.getContent()))
        );

        Map<String, Object> body = Map.of(
            "model", model,
            "messages", messages,
            "max_tokens", 1024
        );

        String rawResponse = groqWebClient
                .post()
                .uri("/openai/v1/chat/completions")
                .bodyValue(body)
                .retrieve()
                .onStatus(status -> !status.is2xxSuccessful(), clientResponse ->
                    clientResponse.bodyToMono(String.class)
                        .map(errorBody -> new RuntimeException("Groq API error " + clientResponse.statusCode() + ": " + errorBody))
                )
                .bodyToMono(String.class)
                .block();

        JsonNode response = new ObjectMapper().readTree(rawResponse);

        String reply = response
                .path("choices")
                .get(0)
                .path("message")
                .path("content")
                .asText();

        return new ChatResponseDTO(reply);
    }
}