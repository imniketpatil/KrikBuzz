package com.krikbuzz.match.controller;

import com.krikbuzz.match.dto.*;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.service.MatchResultService;
import com.krikbuzz.match.service.MatchService;
import com.krikbuzz.match.service.MatchSummaryService;
import com.krikbuzz.match.service.TossService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.krikbuzz.common.enums.TossDecision;
import com.krikbuzz.match.service.TossService.TossResult;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;
    private final MatchResultService matchResultService;
    private final MatchSummaryService matchSummaryService;


    @PostMapping
    public ResponseEntity<Match> createMatch(
            @Valid @RequestBody CreateMatchRequest request
    ) {

        Match match = matchService.createMatch(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(match);
    }

    @PostMapping("/{matchId}/start")
    public ResponseEntity<Match> startMatch(
            @PathVariable UUID matchId
    ) {
        Match match = matchService.startMatch(matchId);
        return ResponseEntity.ok(match);
    }

    @GetMapping
    public ResponseEntity<List<Match>> getAllMatches() {
        return ResponseEntity.ok(matchService.getAllMatches());
    }

    @PostMapping("/{matchId}/toss")
    public ResponseEntity<TossResponse> conductToss(
            @PathVariable UUID matchId
    ) {
        TossResponse response = matchService.conductToss(matchId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{matchId}/result")
    public ResponseEntity<MatchResultResponse> getMatchResult(
            @PathVariable UUID matchId
    ) {
        return ResponseEntity.ok(
                matchResultService.getMatchResult(matchId)
        );
    }

    @GetMapping("/{matchId}/summary")
    public ResponseEntity<MatchSummaryResponse> getMatchSummary(
            @PathVariable UUID matchId
    ) {
        return ResponseEntity.ok(
                matchSummaryService.getMatchSummary(matchId)
        );
    }
}