package com.krikbuzz.match.controller;

import com.krikbuzz.match.simulator.MatchSimulator;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/matches/{matchId}")
@RequiredArgsConstructor
public class SimulationController {

    private final MatchSimulator matchSimulator;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/simulate")
    public Map<String, String> simulateMatch(
            @PathVariable UUID matchId) {

        matchSimulator.startSimulation(matchId);

        return Map.of(
                "message", "Simulation started successfully",
                "status", "RUNNING"
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/simulation/start")
    public Map<String, String> startSimulation(
            @PathVariable UUID matchId) {

        matchSimulator.startSimulation(matchId);

        return Map.of(
                "message", "Simulation started successfully",
                "status", "RUNNING"
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/simulation/stop")
    public Map<String, String> stopSimulation(
            @PathVariable UUID matchId) {

        matchSimulator.stopSimulation(matchId);

        return Map.of(
                "message", "Simulation stopped successfully",
                "status", "STOPPED"
        );
    }

    @GetMapping("/simulation/status")
    public Map<String, Object> getSimulationStatus(
            @PathVariable UUID matchId) {

        boolean running = matchSimulator.isSimulationRunning(matchId);

        return Map.of(
                "matchId", matchId,
                "running", running,
                "status", running ? "RUNNING" : "STOPPED"
        );
    }
}