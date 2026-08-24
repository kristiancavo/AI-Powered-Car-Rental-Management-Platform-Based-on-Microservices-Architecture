package com.carrentalsysbe.controller;

import com.carrentalsysbe.dto.ChatRequestDTO;
import com.carrentalsysbe.dto.ChatResponseDTO;
import com.carrentalsysbe.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @PostMapping
    public ResponseEntity<ChatResponseDTO> chat(@RequestBody ChatRequestDTO request) throws Exception {
        return ResponseEntity.ok(chatService.chat(request));
    }
}   
