package com.krikbuzz.team.controller;

import com.krikbuzz.common.dto.ApiResponse;
import com.krikbuzz.team.dto.AddPlayersRequest;
import com.krikbuzz.team.dto.CreateTeamRequest;
import com.krikbuzz.team.dto.TeamResponse;
import com.krikbuzz.team.service.TeamService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/teams")
@RequiredArgsConstructor
public class TeamController {

    private final TeamService teamService;

    @PostMapping
    public ResponseEntity<ApiResponse<TeamResponse>> createTeam(
            @Valid @RequestBody CreateTeamRequest request
    ) {
        TeamResponse response = teamService.createTeam(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse
                        .<TeamResponse>builder()
                        .message("Team created successfully")
                        .status(HttpStatus.CREATED.toString())
                        .data(response)
                        .timestamp(LocalDateTime.now())
                        .success(true).build());
    }

    @PostMapping("/{teamId}/players")
    public ResponseEntity<ApiResponse<TeamResponse>> addPlayers(
            @PathVariable UUID teamId,
            @Valid @RequestBody AddPlayersRequest request
    ) {
        TeamResponse response = teamService.addPlayers(teamId, request);

        return ResponseEntity.ok(
                ApiResponse
                        .<TeamResponse>builder()
                        .message("Players added to team successfully")
                        .status(HttpStatus.OK.toString())
                        .data(response)
                        .timestamp(LocalDateTime.now())
                        .success(true).build()
        );
    }

    @GetMapping("/{teamId}")
    public ResponseEntity<ApiResponse<TeamResponse>> getTeamById(
            @PathVariable UUID teamId
    ) {
        TeamResponse response = teamService.getTeamById(teamId);

        return ResponseEntity.ok(
                ApiResponse
                        .<TeamResponse>builder()
                        .message("Team fetched successfully")
                        .status(HttpStatus.OK.toString())
                        .data(response)
                        .timestamp(LocalDateTime.now())
                        .success(true).build()
        );
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TeamResponse>>> getAllTeams() {

        List<TeamResponse> teams = teamService.getAllTeams();

        return ResponseEntity.ok(
                ApiResponse
                        .<List<TeamResponse>>builder()
                        .message("Team fetched successfully")
                        .status(HttpStatus.OK.toString())
                        .data(teams)
                        .timestamp(LocalDateTime.now())
                        .success(true).build()
        );
    }
}