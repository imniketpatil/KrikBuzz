
package com.krikbuzz.match.service;

import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.entity.MatchPlayingXI;
import com.krikbuzz.match.repository.MatchPlayingXIRepository;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.team.entity.Team;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

@Slf4j
@Service
@RequiredArgsConstructor
public class InningsTransitionService {

    private final InningsProgressionService progressionService;
    private final MatchPlayingXIRepository playingXIRepository;
    private final MatchRepository matchRepository;

    @Transactional
    public void startSecondInnings(
            Match match,
            MatchState matchState
    ) {

        // Reload match inside the current transaction
        Match managedMatch = matchRepository.findById(match.getId())
                .orElseThrow(() ->
                        new EntityNotFoundException("Match not found")
                );

        // Validate first innings completion
        if (matchState.getInnings() != 1 ||
                !progressionService.isInningsComplete(matchState)) {

            throw new IllegalStateException(
                    "First innings is not completed"
            );
        }

        // Preserve first innings score
        int firstInningsRuns = matchState.getTotalRuns();

        // Second innings batting team
        List<MatchPlayingXI> battingXI =
                playingXIRepository
                        .findByMatch_IdAndTeam_IdOrderByBattingOrderAsc(
                                managedMatch.getId(),
                                managedMatch.getBowlingFirst().getId()
                        );

        // Second innings bowling team
        List<MatchPlayingXI> bowlingXI =
                playingXIRepository
                        .findByMatch_IdAndTeam_IdOrderByBattingOrderAsc(
                                managedMatch.getId(),
                                managedMatch.getBattingFirst().getId()
                        );

        if (battingXI.size() != 11 || bowlingXI.size() != 11) {
            throw new IllegalStateException(
                    "Both teams must have 11 selected players"
            );
        }

        // Opening batsmen
        String striker = battingXI.get(0).getPlayer().getName();
        String nonStriker = battingXI.get(1).getPlayer().getName();

        // Find eligible bowlers
        List<MatchPlayingXI> eligibleBowlers = bowlingXI.stream()
                .filter(xi -> xi.getPlayer().isCanBowl())
                .filter(xi -> {
                    String role = xi.getPlayer().getRole().name();

                    return role.equals("BOWLER")
                            || role.equals("ALL_ROUNDER");
                })
                .toList();

        if (eligibleBowlers.isEmpty()) {
            throw new IllegalStateException(
                    "No eligible bowlers available"
            );
        }

        // Select opening bowler
        MatchPlayingXI selectedBowler = eligibleBowlers.get(
                ThreadLocalRandom.current()
                        .nextInt(eligibleBowlers.size())
        );

        // Calculate second innings target
        int target = progressionService.calculateTarget(firstInningsRuns);

        // Initialize batting lineup
        List<String> battingLineup = battingXI.stream()
                .map(xi -> xi.getPlayer().getName())
                .toList();

        // Initialize bowling lineup
        List<String> bowlingLineup = eligibleBowlers.stream()
                .map(xi -> xi.getPlayer().getName())
                .toList();

        // Reset match state for second innings
        matchState.setFirstInningsRuns(firstInningsRuns);
        matchState.setTargetRuns(target);

        matchState.setInnings(2);

        matchState.setTotalRuns(0);
        matchState.setWickets(0);
        matchState.setLegalBalls(0);

        matchState.setStriker(striker);
        matchState.setNonStriker(nonStriker);

        matchState.setBattingLineup(battingLineup);
        matchState.setBowlingLineup(bowlingLineup);

        matchState.setDismissedBatsmen(new HashSet<>());
        matchState.setNextBatterIndex(2);

        matchState.setCurrentBowler(
                selectedBowler.getPlayer().getName()
        );

        // Reset bowler statistics
        HashMap<String, Integer> oversBowled = new HashMap<>();

        bowlingLineup.forEach(name -> oversBowled.put(name, 0));

        matchState.setOversBowledByBowler(oversBowled);
        matchState.setCurrentBowlerOver(-1);


        // Swap active team IDs in MatchState
        UUID previousBattingTeamId = matchState.getBattingTeamId();

        matchState.setBattingTeamId(matchState.getBowlingTeamId());
        matchState.setBowlingTeamId(previousBattingTeamId);

// Swap active teams in Match entity
        Team previousBattingTeam = managedMatch.getCurrentBattingTeam();

        managedMatch.setCurrentBattingTeam(
                managedMatch.getCurrentBowlingTeam()
        );

        managedMatch.setCurrentBowlingTeam(previousBattingTeam);


        // Log second innings details
        log.info("========== VERIFY SECOND INNINGS ==========");

        log.info("MatchState Batting Team ID: {}",
                matchState.getBattingTeamId());

        log.info("MatchState Bowling Team ID: {}",
                matchState.getBowlingTeamId());

        log.info("Match Entity Batting Team ID: {}",
                managedMatch.getCurrentBattingTeam().getId());

        log.info("Match Entity Bowling Team ID: {}",
                managedMatch.getCurrentBowlingTeam().getId());

        log.info("Current Score: {}/{}",
                matchState.getTotalRuns(),
                matchState.getWickets());

        log.info("First Innings Runs: {}",
                matchState.getFirstInningsRuns());

        log.info("Target: {}",
                matchState.getTargetRuns());

        log.info("===========================================");
    }
}
