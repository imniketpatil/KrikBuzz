package com.krikbuzz.match.entity;

import com.krikbuzz.player.entity.Player;
import com.krikbuzz.team.entity.Team;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "match_playing_xi",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_match_player",
                        columnNames = {"match_id", "player_id"}
                ),
                @UniqueConstraint(
                        name = "uk_match_batting_order",
                        columnNames = {"match_id", "team_id", "batting_order"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class MatchPlayingXI {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id", nullable = false)
    private Team team;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id", nullable = false)
    private Player player;

    @Column(name = "batting_order", nullable = false)
    private Integer battingOrder;

    @Column(nullable = false)
    private boolean captain;

    @Column(nullable = false)
    private boolean wicketKeeper;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}