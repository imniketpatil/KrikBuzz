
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
import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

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

    // Stores the scheduled task for each match.
    private final Map<UUID, ScheduledFuture<?>> runningSimulations =
            new ConcurrentHashMap<>();

    // Coordinates starting, stopping and delivery processing per match.
    private final Map<UUID, ReentrantLock> simulationLocks =
            new ConcurrentHashMap<>();

    private final ScheduledExecutorService scheduler =
            Executors.newScheduledThreadPool(4);

    /**
     * Start automatic simulation for a particular match.
     */
    @Transactional
    public void startSimulation(UUID matchId) {

        ReentrantLock lock = simulationLocks.computeIfAbsent(
                matchId,
                id -> new ReentrantLock()
        );

        lock.lock();

        try {

            if (runningSimulations.containsKey(matchId)) {
                throw new IllegalStateException(
                        "Simulation is already running for this match"
                );
            }

            Match match = matchRepository.findByIdForUpdate(matchId)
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

            // Schedule the first delivery after the configured interval.
            ScheduledFuture<?> task = scheduler.scheduleAtFixedRate(
                    () -> simulateDelivery(matchId),
                    intervalMs,
                    intervalMs,
                    TimeUnit.MILLISECONDS
            );

            runningSimulations.put(matchId, task);

            log.info(
                    "Automatic simulation started for match: {}",
                    matchId
            );

        } finally {
            lock.unlock();
        }
    }

    /**
     * Stop automatic simulation.
     *
     * Waits for any currently executing delivery to finish.
     * No subsequent automatic delivery will be processed.
     */
    @Transactional
    public void stopSimulation(UUID matchId) {

        ReentrantLock lock = simulationLocks.computeIfAbsent(
                matchId,
                id -> new ReentrantLock()
        );

        lock.lock();

        try {

            // Remove the task and prevent future executions.
            ScheduledFuture<?> task =
                    runningSimulations.remove(matchId);

            if (task != null) {
                task.cancel(false);
            }

            // The lock ensures the current delivery has finished.
            matchRepository.findByIdForUpdate(matchId)
                    .ifPresent(match -> {
                        match.setSimulationStatus(
                                SimulationStatus.STOPPED
                        );

                        matchRepository.save(match);
                    });

            log.info(
                    "Automatic simulation stopped for match: {}",
                    matchId
            );

        } finally {
            lock.unlock();
        }
    }

    /**
     * Check whether automatic simulation is running.
     */
    public boolean isSimulationRunning(UUID matchId) {

        return runningSimulations.containsKey(matchId);
    }

    /**
     * Executes independently for each match.
     */
    private void simulateDelivery(UUID matchId) {

        ReentrantLock lock = simulationLocks.computeIfAbsent(
                matchId,
                id -> new ReentrantLock()
        );

        lock.lock();

        try {

            // Do not process if simulation was stopped.
            if (!runningSimulations.containsKey(matchId)) {
                return;
            }

            Match match = matchRepository.findById(matchId)
                    .orElse(null);

            // Stop if match does not exist or is no longer LIVE.
            if (match == null ||
                    match.getStatus() != MatchStatus.LIVE) {

                log.info(
                        "Match is no longer LIVE. Stopping simulation: {}",
                        matchId
                );

                stopSimulation(matchId);
                return;
            }

            // Ensure match state is available.
            if (!matchStateManager.exists(matchId)) {

                log.error(
                        "Match state missing for match: {}",
                        matchId
                );

                stopSimulation(matchId);
                return;
            }

            MatchState matchState =
                    matchStateManager.getMatchState(matchId);

            // Generate the next delivery.
            DeliveryRequest request =
                    deliveryGenerator.generateDelivery(matchState);

            // Process through simulator-specific delivery method.
            deliveryProcessingService.processSimulatedDelivery(
                    matchId,
                    request
            );

            log.info(
                    "Simulated delivery processed for match: {}",
                    matchId
            );

            // Check whether delivery processing completed the match.
            Match updatedMatch = matchRepository.findById(matchId)
                    .orElse(null);

            if (updatedMatch == null ||
                    updatedMatch.getStatus() != MatchStatus.LIVE) {

                log.info(
                        "Match completed or unavailable. Stopping simulation: {}",
                        matchId
                );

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

        } finally {
            lock.unlock();
        }
    }

    /**
     * Gracefully shut down simulator scheduler.
     */
    @PreDestroy
    public void shutdown() {

        runningSimulations.values().forEach(
                task -> task.cancel(false)
        );

        runningSimulations.clear();

        scheduler.shutdown();

        log.info("Match simulator scheduler shut down.");
    }
}
