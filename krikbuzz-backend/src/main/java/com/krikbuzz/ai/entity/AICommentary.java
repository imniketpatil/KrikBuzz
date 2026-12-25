package com.krikbuzz.ai.entity;

import com.krikbuzz.match.entity.Match;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "ai_commentaries",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_match_ball_commentary",
                        columnNames = {"match_id", "ball_seq"}
                )
        }
)
@Getter
@Setter
public class AICommentary {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    @Column(name = "ball_seq", nullable = false)
    private Long ballSeq;

    @Column(nullable = false, length = 1000)
    private String commentary;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}