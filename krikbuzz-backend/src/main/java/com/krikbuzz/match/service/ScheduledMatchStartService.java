package com.krikbuzz.match.service;

import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.MatchRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ScheduledMatchStartService {

    private final MatchRepository matchRepository;
    private final MatchService matchService;

    @Scheduled(fixedDelay = 30_000)
    public void startScheduledMatches() {

        LocalDateTime now = LocalDateTime.now();

        List<Match> matches =
                matchRepository.findByStatusAndScheduledAtLessThanEqual(
                        MatchStatus.UPCOMING,
                        now
                );

        for (Match match : matches) {

            // Process only matches with automatic start enabled
            if (!match.isAutoStartEnabled()) {
                continue;
            }

            // Wait until admin conducts the toss
            if (match.getTossWinner() == null
                    || match.getTossDecision() == null
                    || match.getBattingFirst() == null
                    || match.getBowlingFirst() == null) {

                log.info(
                        "Match {} is waiting for admin toss.",
                        match.getId()
                );

                continue;
            }

            try {
                matchService.startMatch(match.getId());

                log.info(
                        "Automatically started scheduled match: {}",
                        match.getId()
                );

            } catch (Exception exception) {
                log.error(
                        "Failed to automatically start match {}: {}",
                        match.getId(),
                        exception.getMessage()
                );
            }
        }
    }
}