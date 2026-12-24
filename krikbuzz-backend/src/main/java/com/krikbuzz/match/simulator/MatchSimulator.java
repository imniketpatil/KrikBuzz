
package com.krikbuzz.match.simulator;

import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.common.enums.SimulationStatus;
import com.krikbuzz.match.dto.DeliveryRequest;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.match.service.DeliveryProcessingService;
import com.krikbuzz.match.service.MatchState;
import com.krikbuzz.match.service.MatchStateManager;

import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.UUID;
import java.util.Map;
import java.util.concurrent.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class MatchSimulator {

    private final DeliveryProcessingService deliveryProcessingService;
    private final DeliveryGenerator deliveryGenerator;
    private final MatchRepository matchRepository;
    private final MatchStateManager matchStateManager;

    @Value("${krikbuzz.simulator.interval-ms:3000}")
    private long intervalMs;

    // Each match has its own scheduled task.
    private final Map<UUID, ScheduledFuture<?>> runningSimulations =
            new ConcurrentHashMap<>();

    private final ScheduledExecutorService scheduler =
            Executors.newScheduledThreadPool(4);

    // Start simulation for a particular match.
    public synchronized void startSimulation(UUID matchId) {

        if (runningSimulations.containsKey(matchId)) {
            throw new IllegalStateException(
                    "Simulation is already running for this match"
            );
        }

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Match not found")
                );

        if (match.getStatus() != MatchStatus.LIVE) {
            throw new IllegalStateException(
                    "Only LIVE matches can be simulated"
            );
        }

        if (!matchStateManager.exists(matchId)) {
            throw new IllegalStateException(
                    "Match state not initialized"
            );
        }

        match.setSimulationStatus(SimulationStatus.RUNNING);
        matchRepository.save(match);

        ScheduledFuture<?> task = scheduler.scheduleAtFixedRate(
                () -> simulateDelivery(matchId),
                0,
                intervalMs,
                TimeUnit.MILLISECONDS
        );

        runningSimulations.put(matchId, task);

        log.info("Simulation started for match: {}", matchId);
    }

    // Stop simulation for a particular match.
    public synchronized void stopSimulation(UUID matchId) {

        ScheduledFuture<?> task = runningSimulations.remove(matchId);

        if (task != null) {
            task.cancel(false);
        }

        matchRepository.findById(matchId).ifPresent(match -> {
            match.setSimulationStatus(SimulationStatus.STOPPED);
            matchRepository.save(match);
        });

        log.info("Simulation stopped for match: {}", matchId);
    }

    // Check whether a particular match is being simulated.
    public boolean isSimulationRunning(UUID matchId) {
        return runningSimulations.containsKey(matchId);
    }

    // Executes independently for each match.
    private void simulateDelivery(UUID matchId) {

        try {
            Match match = matchRepository.findById(matchId)
                    .orElse(null);

            if (match == null || match.getStatus() != MatchStatus.LIVE) {
                stopSimulation(matchId);
                return;
            }

            if (!matchStateManager.exists(matchId)) {
                log.error("Match state missing for match: {}", matchId);
                stopSimulation(matchId);
                return;
            }

            MatchState matchState =
                    matchStateManager.getMatchState(matchId);

            DeliveryRequest request =
                    deliveryGenerator.generateDelivery(matchState);

            deliveryProcessingService.processDelivery(matchId, request);

            // Check whether delivery processing completed the match.
            Match updatedMatch = matchRepository.findById(matchId)
                    .orElse(null);

            if (updatedMatch == null ||
                    updatedMatch.getStatus() != MatchStatus.LIVE) {
                stopSimulation(matchId);
            }

        } catch (Exception exception) {
            log.error(
                    "Simulation failed for match {}: {}",
                    matchId,
                    exception.getMessage(),
                    exception
            );

            stopSimulation(matchId);
        }
    }

    @PreDestroy
    public void shutdown() {
        runningSimulations.values().forEach(task -> task.cancel(false));
        runningSimulations.clear();
        scheduler.shutdownNow();
    }
}
