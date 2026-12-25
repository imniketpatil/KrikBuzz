package com.krikbuzz.chat.controller;

import com.krikbuzz.auth.security.CustomUserDetails;
import com.krikbuzz.chat.dto.ChatRequest;
import com.krikbuzz.chat.dto.ChatResponse;
import com.krikbuzz.chat.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/matches/{matchId}")
public class ChatController {

    private final ChatService chatService;

    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> sendMessage(
            @PathVariable UUID matchId,
            @Valid @RequestBody ChatRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        ChatResponse response = chatService.sendMessage(
                matchId,
                userDetails.getUserId(),
                request
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}