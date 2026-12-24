package com.krikbuzz.player.service;

import com.krikbuzz.player.dto.CreatePlayerRequest;
import com.krikbuzz.player.dto.PlayerResponse;
import com.krikbuzz.player.entity.Player;
import com.krikbuzz.player.repository.PlayerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PlayerService {

    private final PlayerRepository playerRepository;

    @Transactional
    public PlayerResponse createPlayer(CreatePlayerRequest request) {

        // Check whether player already exists
        if (playerRepository.existsByNameIgnoreCase(request.name())) {
            throw new IllegalArgumentException(
                    "Player already exists: " + request.name()
            );
        }

        // Convert DTO into Entity
        Player player = new Player();

        player.setName(request.name());
        player.setRole(request.role());
        player.setCanBowl(request.canBowl());

        // Save player
        Player savedPlayer = playerRepository.save(player);

        // Convert Entity into Response DTO
        return mapToResponse(savedPlayer);
    }

    @Transactional(readOnly = true)
    public List<PlayerResponse> getAllPlayers() {

        return playerRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PlayerResponse getPlayerById(UUID id) {

        Player player = playerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Player not found with ID: " + id
                ));

        return mapToResponse(player);
    }

    private PlayerResponse mapToResponse(Player player) {

        return new PlayerResponse(
                player.getId(),
                player.getName(),
                player.getRole(),
                player.isCanBowl()
        );
    }

}