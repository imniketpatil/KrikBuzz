package com.krikbuzz.ai.service;

import com.krikbuzz.ai.entity.AIInningsSummary;
import com.krikbuzz.ai.repository.AIInningsSummaryRepository;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.MatchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AIInningsSummaryPersistenceService {

    private final AIInningsSummaryRepository summaryRepository;
    private final MatchRepository matchRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public AIInningsSummary saveSummary(
            UUID matchId,
            Integer innings,
            String teamName,
            Integer totalRuns,
            Integer wickets,
            Integer legalBalls,
            Double runRate,
            String highlightOne,
            String highlightTwo,
            String highlightThree
    ) {

        var existing = summaryRepository.findByMatch_IdAndInnings(
                matchId, innings
        );

        if (existing.isPresent()) {
            return existing.get();
        }

        Match match = matchRepository.getReferenceById(matchId);

        AIInningsSummary summary = new AIInningsSummary();
        summary.setMatch(match);
        summary.setInnings(innings);
        summary.setTeamName(teamName);
        summary.setTotalRuns(totalRuns);
        summary.setWickets(wickets);
        summary.setLegalBalls(legalBalls);
        summary.setRunRate(runRate);
        summary.setHighlightOne(highlightOne);
        summary.setHighlightTwo(highlightTwo);
        summary.setHighlightThree(highlightThree);

        return summaryRepository.save(summary);
    }
}