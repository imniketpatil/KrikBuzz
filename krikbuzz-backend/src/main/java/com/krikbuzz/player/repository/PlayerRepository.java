package com.krikbuzz.player.repository;

import com.krikbuzz.player.entity.Player;
import com.krikbuzz.player.entity.PlayerRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PlayerRepository extends JpaRepository<Player, UUID> {

    List<Player> findByRole(PlayerRole role);

    List<Player> findByCanBowlTrue();

    boolean existsByNameIgnoreCase(String name);
}