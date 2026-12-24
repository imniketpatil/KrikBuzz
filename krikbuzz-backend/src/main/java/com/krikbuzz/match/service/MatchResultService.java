
package com.krikbuzz.match.service;

import com.krikbuzz.common.enums.MatchResultType;
import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.match.dto.MatchResultResponse;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.team.entity.Team;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatchResultService {

    private final MatchRepository matchRepository;



    @Transactional
    public void calculateAndSaveResult(
            Match match,
            MatchState matchState
    ) {

        Match managedMatch = matchRepository.findById(match.getId())
                .orElseThrow(() ->
                        new RuntimeException("Match not found")
                );

        int firstInningsRuns = matchState.getFirstInningsRuns();
        int secondInningsRuns = matchState.getTotalRuns();
        int secondInningsWickets = matchState.getWickets();

        log.info("Calculating result for match: {}", managedMatch.getId());
        log.info("First innings runs: {}", firstInningsRuns);
        log.info("Second innings runs: {}", secondInningsRuns);
        log.info("Second innings wickets: {}", secondInningsWickets);

        Team firstBattingTeam = managedMatch.getBattingFirst();
        Team secondBattingTeam = managedMatch.getBowlingFirst();

        if (firstInningsRuns > secondInningsRuns) {

            int margin = firstInningsRuns - secondInningsRuns;

            managedMatch.setWinningTeam(firstBattingTeam);
            managedMatch.setResultType(MatchResultType.RUNS);
            managedMatch.setWinningMargin(margin);
            managedMatch.setResultDescription(
                    firstBattingTeam.getName()
                            + " won by " + margin + " runs"
            );

        } else if (secondInningsRuns > firstInningsRuns) {

            int wicketsRemaining = 10 - secondInningsWickets;

            managedMatch.setWinningTeam(secondBattingTeam);
            managedMatch.setResultType(MatchResultType.WICKETS);
            managedMatch.setWinningMargin(wicketsRemaining);
            managedMatch.setResultDescription(
                    secondBattingTeam.getName()
                            + " won by " + wicketsRemaining + " wickets"
            );

        } else {

            managedMatch.setWinningTeam(null);
            managedMatch.setResultType(MatchResultType.TIE);
            managedMatch.setWinningMargin(0);
            managedMatch.setResultDescription("Match tied");
        }

        managedMatch.setStatus(MatchStatus.COMPLETED);
        managedMatch.setCompletedAt(java.time.LocalDateTime.now());

        matchRepository.saveAndFlush(managedMatch);

        log.info("Saved match result: {}", managedMatch.getResultDescription());
    }



    @Transactional(readOnly = true)
    public MatchResultResponse getMatchResult(UUID matchId) {

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found")
                );

        return new MatchResultResponse(
                match.getId(),
                match.getStatus(),
                match.getWinningTeam() != null
                        ? match.getWinningTeam().getName()
                        : null,
                match.getResultType(),
                match.getWinningMargin(),
                match.getResultDescription()
        );
    }
}
