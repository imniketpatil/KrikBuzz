package com.krikbuzz.match.controller;

import com.krikbuzz.match.dto.CreateMatchRequest;
import com.krikbuzz.match.dto.StartMatchRequest;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.service.MatchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;

    @PostMapping
    public ResponseEntity<Match> createMatch(
            @Valid @RequestBody CreateMatchRequest request
    ) {

        Match match = matchService.createMatch(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(match);
    }

    @PostMapping("/{matchId}/start")
    public ResponseEntity<Match> startMatch(
            @PathVariable UUID matchId,
            @Valid @RequestBody StartMatchRequest request
    ) {

        Match match = matchService.startMatch(matchId, request);

        return ResponseEntity.ok(match);
    }

    @GetMapping
    public ResponseEntity<List<Match>> getAllMatches() {
        return ResponseEntity.ok(matchService.getAllMatches());
    }

}