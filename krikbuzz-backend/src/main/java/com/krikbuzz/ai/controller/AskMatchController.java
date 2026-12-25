package com.krikbuzz.ai.controller;

import com.krikbuzz.ai.dto.AskMatchRequest;
import com.krikbuzz.ai.dto.AskMatchResponse;
import com.krikbuzz.ai.service.AskMatchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/matches/{matchId}/ask")
@RequiredArgsConstructor
public class AskMatchController {

    private final AskMatchService askMatchService;

    @PostMapping
    public AskMatchResponse askMatch(
            @PathVariable UUID matchId,
            @Valid @RequestBody AskMatchRequest request
    ) {
        return askMatchService.askMatch(
                matchId,
                request.question()
        );
    }
}