package com.krikbuzz.ai.service;

import com.krikbuzz.ai.dto.AIInningsSummaryResponse;
import com.krikbuzz.ai.repository.AIInningsSummaryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AIInningsSummaryQueryService {

    private final AIInningsSummaryRepository summaryRepository;

    @Transactional(readOnly = true)
    public List<AIInningsSummaryResponse> getSummaries(
            java.util.UUID matchId
    ) {

        return summaryRepository
                .findByMatch_IdOrderByInningsAsc(matchId)
                .stream()
                .map(summary -> new AIInningsSummaryResponse(
                        summary.getId(),
                        summary.getMatch().getId(),
                        summary.getInnings(),
                        summary.getTeamName(),
                        summary.getTotalRuns(),
                        summary.getWickets(),
                        summary.getLegalBalls(),
                        summary.getRunRate(),
                        List.of(
                                summary.getHighlightOne(),
                                summary.getHighlightTwo(),
                                summary.getHighlightThree()
                        ),
                        summary.getCreatedAt()
                ))
                .toList();
    }
}