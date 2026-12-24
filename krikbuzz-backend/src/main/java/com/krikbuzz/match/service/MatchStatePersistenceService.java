package com.krikbuzz.match.service;

import com.krikbuzz.match.entity.MatchStateEntity;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.match.repository.MatchStateRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MatchStatePersistenceService {

    private final MatchStateRepository matchStateRepository;
    private final MatchRepository matchRepository;

    // Save or update match state
    @Transactional
    public void save(UUID matchId, MatchState state) {

        MatchStateEntity entity = matchStateRepository
                .findByMatch_Id(matchId)
                .orElseGet(() -> {
                    MatchStateEntity newEntity = new MatchStateEntity();
                    newEntity.setMatch(
                            matchRepository.getReferenceById(matchId)
                    );
                    return newEntity;
                });

        entity.setInnings(state.getInnings());
        entity.setTotalRuns(state.getTotalRuns());
        entity.setWickets(state.getWickets());
        entity.setLegalBalls(state.getLegalBalls());
        entity.setTotalOvers(state.getTotalOvers());

        entity.setTargetRuns(state.getTargetRuns());
        entity.setFirstInningsRuns(state.getFirstInningsRuns());

        entity.setStriker(state.getStriker());
        entity.setNonStriker(state.getNonStriker());
        entity.setCurrentBowler(state.getCurrentBowler());

        entity.setBattingTeamId(state.getBattingTeamId());
        entity.setBowlingTeamId(state.getBowlingTeamId());

        entity.setBattingLineup(
                new ArrayList<>(state.getBattingLineup())
        );

        entity.setBowlingLineup(
                new ArrayList<>(state.getBowlingLineup())
        );

        entity.setOversBowledByBowler(
                new HashMap<>(state.getOversBowledByBowler())
        );

        entity.setCurrentBowlerOver(state.getCurrentBowlerOver());

        entity.setDismissedBatsmen(
                new HashSet<>(state.getDismissedBatsmen())
        );

        entity.setNextBatterIndex(state.getNextBatterIndex());

        matchStateRepository.save(entity);
    }

    // Restore match state from database
    @Transactional(readOnly = true)
    public Optional<MatchState> restore(UUID matchId) {

        return matchStateRepository.findByMatch_Id(matchId)
                .map(this::toMatchState);
    }

    private MatchState toMatchState(MatchStateEntity entity) {

        MatchState state = new MatchState();

        state.setInnings(entity.getInnings());
        state.setTotalRuns(entity.getTotalRuns());
        state.setWickets(entity.getWickets());
        state.setLegalBalls(entity.getLegalBalls());
        state.setTotalOvers(entity.getTotalOvers());

        state.setTargetRuns(entity.getTargetRuns());
        state.setFirstInningsRuns(entity.getFirstInningsRuns());

        state.setStriker(entity.getStriker());
        state.setNonStriker(entity.getNonStriker());
        state.setCurrentBowler(entity.getCurrentBowler());

        state.setBattingTeamId(entity.getBattingTeamId());
        state.setBowlingTeamId(entity.getBowlingTeamId());

        state.setBattingLineup(
                new ArrayList<>(entity.getBattingLineup())
        );

        state.setBowlingLineup(
                new ArrayList<>(entity.getBowlingLineup())
        );

        state.setOversBowledByBowler(
                new HashMap<>(entity.getOversBowledByBowler())
        );

        state.setCurrentBowlerOver(entity.getCurrentBowlerOver());

        state.setDismissedBatsmen(
                new HashSet<>(entity.getDismissedBatsmen())
        );

        state.setNextBatterIndex(entity.getNextBatterIndex());

        return state;
    }
}