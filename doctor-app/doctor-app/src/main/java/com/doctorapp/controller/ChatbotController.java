package com.doctorapp.controller;

import com.doctorapp.dto.ChatRequest;
import com.doctorapp.dto.ChatResponse;
import com.doctorapp.service.ChatbotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/chat")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class ChatbotController {
    
    @Autowired
    private ChatbotService chatbotService;
    
    @PostMapping("/send-message")
    public ResponseEntity<?> sendMessage(
            @RequestParam Long patientId,
            @RequestBody ChatRequest request) {
        try {
            ChatResponse response = chatbotService.sendMessage(patientId, request.getMessage());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }
    
    @GetMapping("/history/{patientId}")
    public ResponseEntity<?> getChatHistory(@PathVariable Long patientId) {
        try {
            List<ChatResponse> history = chatbotService.getChatHistory(patientId);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }
    
    public static class ErrorResponse {
        public String error;
        
        public ErrorResponse(String error) {
            this.error = error;
        }
    }
}