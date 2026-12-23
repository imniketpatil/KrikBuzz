package com.krikbuzz.match.simulator;

import com.krikbuzz.match.service.DeliveryProcessingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.match.service.MatchState;
import com.krikbuzz.match.service.MatchStateManager;
import com.krikbuzz.match.service.InningsProgressionService;
import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.match.dto.DeliveryRequest;

import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class MatchSimulator {

    @Value("${krikbuzz.simulator.match-id:}")
    private String demoMatchId;

    private final DeliveryProcessingService deliveryProcessingService;
    private final DeliveryGenerator deliveryGenerator;
    private final MatchRepository matchRepository;
    private final MatchStateManager matchStateManager;
    private final InningsProgressionService inningsProgressionService;


    @Scheduled(fixedRateString = "${krikbuzz.simulator.interval-ms:3000}")
    public void simulateDelivery() {

        if (demoMatchId == null || demoMatchId.isBlank()) {
            return;
        }

        UUID matchId = UUID.fromString(demoMatchId);

        Match match = matchRepository.findById(matchId)
                .orElse(null);

        if (match == null || match.getStatus() != MatchStatus.LIVE) {
            return;
        }

        if (!matchStateManager.exists(matchId)) {
            return;
        }

        MatchState matchState = matchStateManager.getMatchState(matchId);

        if (inningsProgressionService.isInningsComplete(matchState)) {
            return;
        }

        DeliveryRequest request =
                deliveryGenerator.generateDelivery(matchState);

        deliveryProcessingService.processDelivery(matchId, request);
    }
}