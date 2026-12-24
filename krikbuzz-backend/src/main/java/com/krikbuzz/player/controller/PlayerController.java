package com.krikbuzz.player.controller;

import com.krikbuzz.common.dto.ApiResponse;
import com.krikbuzz.player.dto.CreatePlayerRequest;
import com.krikbuzz.player.dto.PlayerResponse;
import com.krikbuzz.player.service.PlayerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/players")
@RequiredArgsConstructor
public class PlayerController {

    private final PlayerService playerService;

    @PostMapping
    public ResponseEntity<ApiResponse<PlayerResponse>> createPlayer(
            @Valid @RequestBody CreatePlayerRequest request
    ) {
        PlayerResponse response = playerService.createPlayer(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.<PlayerResponse>builder().message("Player created successfully").status(HttpStatus.CREATED.toString()).data(response).timestamp(LocalDateTime.now()).success(true).build());
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PlayerResponse>>> getAllPlayers() {

        List<PlayerResponse> players = playerService.getAllPlayers();

        return ResponseEntity.ok(
                ApiResponse.
                        <List<PlayerResponse>>builder()
                        .message("Player fetched successfully")
                        .status(HttpStatus.CREATED.toString())
                        .data(players)
                        .timestamp(LocalDateTime.now())
                        .success(true)
                        .build()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PlayerResponse>> getPlayerById(
            @PathVariable UUID id
    ) {
        PlayerResponse response = playerService.getPlayerById(id);

        return ResponseEntity.ok(
                ApiResponse.<PlayerResponse>builder()
                        .message("Player fetched successfully")
                        .status(HttpStatus.CREATED.toString())
                        .data(response)
                        .timestamp(LocalDateTime.now())
                        .success(true)
                        .build()
        );
    }
}