package com.doctorapp.service;

import com.doctorapp.dto.ChatResponse;
import com.doctorapp.entity.ChatSession;
import com.doctorapp.entity.Patient;
import com.doctorapp.repository.ChatSessionRepository;
import com.doctorapp.repository.PatientRepository;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.List;
import java.util.Scanner;
import java.util.stream.Collectors;

@Service
public class ChatbotService {

    @Autowired
    private ChatSessionRepository chatSessionRepository;

    @Autowired
    private PatientRepository patientRepository;
    
//    @Value("${claude.api.key}")
//    private String claudeApiKey;
    
    @Value("${groq.api.key}")
    private String groqApiKey;

    public ChatResponse sendMessage(Long patientId, String userMessage) {
        // Get patient
        Patient patient = patientRepository.findById(patientId)
            .orElseThrow(() -> new RuntimeException("Patient not found"));

        // Call Gemini API
        String botResponse = callGeminiAPI(userMessage);

        // Save to database
        ChatSession chatSession = new ChatSession();
        chatSession.setPatient(patient);
        chatSession.setUserMessage(userMessage);
        chatSession.setBotResponse(botResponse);

        ChatSession saved = chatSessionRepository.save(chatSession);

        // Return DTO
        return new ChatResponse(
            saved.getId(),
            saved.getUserMessage(),
            saved.getBotResponse(),
            saved.getCreatedAt()
        );
    }

    private String callGeminiAPI(String userMessage) {
    try {
        System.out.println("=== GROQ API CALL ===");
        System.out.println("Message: " + userMessage);
        
        String systemPrompt = "You are a helpful medical triage assistant. " +
            "Ask clarifying questions about symptoms. " +
            "Assess the urgency of the condition. " +
            "Remind users that you are NOT a real doctor and they should consult a professional. " +
            "Be empathetic, brief, and clear. Keep response under 150 words.";

        // Build JSON request for Groq
        JsonObject requestBody = new JsonObject();
        requestBody.addProperty("model", "llama-3.1-8b-instant");
        requestBody.addProperty("temperature", 0.7);
        requestBody.addProperty("max_tokens", 300);
        
        // Add messages array
        com.google.gson.JsonArray messagesArray = new com.google.gson.JsonArray();
        
        // System message
        JsonObject systemMsg = new JsonObject();
        systemMsg.addProperty("role", "system");
        systemMsg.addProperty("content", systemPrompt);
        messagesArray.add(systemMsg);
        
        // User message
        JsonObject userMsg = new JsonObject();
        userMsg.addProperty("role", "user");
        userMsg.addProperty("content", userMessage);
        messagesArray.add(userMsg);
        
        requestBody.add("messages", messagesArray);

        // Call Groq API
        String urlString = "https://api.groq.com/openai/v1/chat/completions";
        System.out.println("Calling: " + urlString);
        
        URL url = new URL(urlString);
        HttpURLConnection connection = (HttpURLConnection) url.openConnection();
        
        connection.setRequestMethod("POST");
        connection.setRequestProperty("Content-Type", "application/json");
        connection.setRequestProperty("Authorization", "Bearer " + groqApiKey);
        connection.setDoOutput(true);
        connection.setConnectTimeout(30000);
        connection.setReadTimeout(30000);

        // Send request
        try (OutputStream os = connection.getOutputStream()) {
            byte[] input = requestBody.toString().getBytes("utf-8");
            os.write(input, 0, input.length);
            os.flush();
        }

        // Get response
        int responseCode = connection.getResponseCode();
        System.out.println("Response Code: " + responseCode);

        if (responseCode == 200) {
            Scanner scanner = new Scanner(connection.getInputStream()).useDelimiter("\\A");
            String responseBody = scanner.hasNext() ? scanner.next() : "";
            scanner.close();

            System.out.println("Raw Response: " + responseBody.substring(0, Math.min(500, responseBody.length())));

            // Parse JSON response
            Gson gson = new Gson();
            JsonObject responseJson = gson.fromJson(responseBody, JsonObject.class);
            
            String botResponse = responseJson
                .getAsJsonArray("choices")
                .get(0).getAsJsonObject()
                .getAsJsonObject("message")
                .get("content")
                .getAsString();
            
            botResponse = botResponse.trim();
            
            System.out.println("Bot Response: " + botResponse);
            return botResponse;
        } else {
            Scanner errorScanner = new Scanner(connection.getErrorStream()).useDelimiter("\\A");
            String errorBody = errorScanner.hasNext() ? errorScanner.next() : "";
            errorScanner.close();
            System.out.println("Error Code: " + responseCode);
            System.out.println("Error Body: " + errorBody);
            
            return "I'm having trouble connecting to the AI service. Please try again in a moment. " +
                   "If this is urgent, please call emergency services.";
        }

    } catch (Exception e) {
        System.out.println("Exception: ");
        e.printStackTrace();
        return "I'm having trouble processing your request. Please try again later. " +
               "If this is urgent, please call emergency services.";
    }
}

    public List<ChatResponse> getChatHistory(Long patientId) {
        List<ChatSession> sessions = chatSessionRepository.findByPatientIdOrderByCreatedAtDesc(patientId);

        return sessions.stream()
            .map(session -> new ChatResponse(
                session.getId(),
                session.getUserMessage(),
                session.getBotResponse(),
                session.getCreatedAt()
            ))
            .collect(Collectors.toList());
    }
}