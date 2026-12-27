package com.krikbuzz.match.controller;

import com.krikbuzz.ai.dto.AIInningsSummaryResponse;
import com.krikbuzz.ai.service.AIInningsSummaryQueryService;
import com.krikbuzz.common.exceptions.BadRequestException;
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
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.data.domain.Page;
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

    private final AIInningsSummaryQueryService queryService;

    @GetMapping("/{matchId}/innings-summaries")
    @PreAuthorize("hasAnyRole('FAN', 'ADMIN')")
    public ResponseEntity<List<AIInningsSummaryResponse>> getInningsSummaries(
            @PathVariable UUID matchId
    ) {
        return ResponseEntity.ok(
                queryService.getSummaries(matchId)
        );
    }

    @GetMapping("/{matchId}")
    @PreAuthorize("hasAnyRole('FAN', 'ADMIN')")
    public ResponseEntity<MatchResponseDto> getMatchById(
            @PathVariable UUID matchId
    ) {
        return ResponseEntity.ok(
                matchService.getMatchById(matchId)
        );
    }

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

    @GetMapping(params = {"!status", "!page", "!size"})
    @PreAuthorize("hasAnyRole('FAN', 'ADMIN')")
    public ResponseEntity<List<Match>> getAllMatches() {
        return ResponseEntity.ok(matchService.getAllMatches());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FAN', 'ADMIN')")
    public ResponseEntity<MatchPageResponse<MatchResponseDto>> getMatches(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        Page<MatchResponseDto> matchPage =
                matchService.getMatches(status, page, size);

        return ResponseEntity.ok(MatchPageResponse.from(matchPage));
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
