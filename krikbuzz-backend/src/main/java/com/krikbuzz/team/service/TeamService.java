package com.krikbuzz.team.service;

import com.krikbuzz.player.entity.Player;
import com.krikbuzz.player.repository.PlayerRepository;
import com.krikbuzz.team.dto.AddPlayersRequest;
import com.krikbuzz.team.dto.CreateTeamRequest;
import com.krikbuzz.team.dto.TeamResponse;
import com.krikbuzz.team.entity.Team;
import com.krikbuzz.team.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TeamService {

    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;

    @Transactional
    public TeamResponse createTeam(CreateTeamRequest request) {

        if (teamRepository.existsByNameIgnoreCase(request.name())) {
            throw new IllegalArgumentException("Team already exists");
        }

        if (teamRepository.existsByShortNameIgnoreCase(request.shortName())) {
            throw new IllegalArgumentException("Team short name already exists");
        }

        Team team = new Team();

        team.setName(request.name());
        team.setShortName(request.shortName());
        team.setCountry(request.country());

        Team savedTeam = teamRepository.save(team);

        return mapToResponse(savedTeam);
    }

    @Transactional
    public TeamResponse addPlayers(
            UUID teamId,
            AddPlayersRequest request
    ) {

        Team team = teamRepository.findById(teamId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Team not found"));

        List<Player> players = playerRepository.findAllById(
                request.playerIds()
        );

        // Check whether all requested players exist
        if (players.size() != request.playerIds().stream().distinct().count()) {
            throw new IllegalArgumentException(
                    "One or more players do not exist"
            );
        }

        // Add players without creating duplicate assignments
        for (Player player : players) {
            boolean alreadyAssigned = team.getPlayers()
                    .stream()
                    .anyMatch(existing ->
                            existing.getId().equals(player.getId()));

            if (!alreadyAssigned) {
                team.getPlayers().add(player);
            }
        }

        Team savedTeam = teamRepository.save(team);

        return mapToResponse(savedTeam);
    }

    @Transactional(readOnly = true)
    public TeamResponse getTeamById(UUID teamId) {

        Team team = teamRepository.findById(teamId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Team not found"));

        return mapToResponse(team);
    }

    @Transactional(readOnly = true)
    public List<TeamResponse> getAllTeams() {

        return teamRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private TeamResponse mapToResponse(Team team) {

        List<TeamResponse.TeamPlayerResponse> players =
                team.getPlayers()
                        .stream()
                        .map(player ->
                                new TeamResponse.TeamPlayerResponse(
                                        player.getId(),
                                        player.getName(),
                                        player.getRole().name(),
                                        player.isCanBowl()
                                )
                        )
                        .toList();

        return new TeamResponse(
                team.getId(),
                team.getName(),
                team.getShortName(),
                team.getCountry(),
                players
        );
    }
}