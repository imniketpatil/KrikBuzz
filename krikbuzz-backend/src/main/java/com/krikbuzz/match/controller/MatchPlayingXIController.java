package com.krikbuzz.match.controller;

import com.krikbuzz.common.dto.ApiResponse;
import com.krikbuzz.match.dto.MatchPlayingXIResponse;
import com.krikbuzz.match.dto.SelectPlayingXIRequest;
import com.krikbuzz.match.service.MatchPlayingXIService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/matches/{matchId}/playing-xi")
@RequiredArgsConstructor
public class MatchPlayingXIController {

    private final MatchPlayingXIService playingXIService;

    @PostMapping("/{teamId}")
    public ResponseEntity<ApiResponse<List<MatchPlayingXIResponse>>> selectPlayingXI(
            @PathVariable UUID matchId,
            @PathVariable UUID teamId,
            @Valid @RequestBody SelectPlayingXIRequest request
    ) {
        List<MatchPlayingXIResponse> response =
                playingXIService.selectPlayingXI(matchId, teamId, request);

        return ResponseEntity.ok(
                ApiResponse
                        .<List<MatchPlayingXIResponse>>builder()
                        .message("Playing XI selected successfully")
                        .status(HttpStatus.OK.toString())
                        .data(response)
                        .timestamp(LocalDateTime.now())
                        .success(true).build()

        );
    }

    @GetMapping("/{teamId}")
    public ResponseEntity<ApiResponse<List<MatchPlayingXIResponse>>> getPlayingXI(
            @PathVariable UUID matchId,
            @PathVariable UUID teamId
    ) {

        List<MatchPlayingXIResponse> response =
                playingXIService.getPlayingXI(matchId, teamId);

        return ResponseEntity.ok(
                ApiResponse.<List<MatchPlayingXIResponse>>builder()
                        .message("Playing XI retrieved successfully")
                        .status(HttpStatus.OK.toString())
                        .data(response)
                        .timestamp(LocalDateTime.now())
                        .success(true)
                        .build()
        );
    }
}