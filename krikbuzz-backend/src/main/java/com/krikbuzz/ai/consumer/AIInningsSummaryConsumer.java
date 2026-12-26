package com.krikbuzz.ai.consumer;

import com.krikbuzz.ai.entity.AIInningsSummary;
import com.krikbuzz.ai.event.InningsCompletedEvent;
import com.krikbuzz.ai.service.AIInningsSummaryPersistenceService;
import com.krikbuzz.ai.service.AIInningsSummaryService;
import com.krikbuzz.config.RabbitMQConfig;
import com.krikbuzz.match.entity.Ball;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.realtime.dto.AIInningsSummaryEvent;
import com.krikbuzz.realtime.publisher.RedisEventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class AIInningsSummaryConsumer {

    private final BallRepository ballRepository;
    private final MatchRepository matchRepository;
    private final AIInningsSummaryService summaryService;
    private final AIInningsSummaryPersistenceService persistenceService;
    private final RedisEventPublisher redisEventPublisher;

    @RabbitListener(queues = RabbitMQConfig.AI_INNINGS_SUMMARY_QUEUE)
    @Transactional(readOnly = true)
    public void consume(InningsCompletedEvent event) {

        UUID matchId = event.matchId();
        Integer innings = event.innings();

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Match not found: " + matchId));

        List<Ball> balls =
                ballRepository.findByMatch_IdAndInningsOrderBySeqAsc(
                        matchId, innings
                );

        if (balls.isEmpty()) {
            throw new IllegalStateException("No deliveries found for innings");
        }

        int totalRuns = balls.stream()
                .mapToInt(Ball::getTotalRuns)
                .sum();

        int wickets = (int) balls.stream()
                .filter(ball -> Boolean.TRUE.equals(ball.getIsWicket()))
                .count();

        int legalBalls = (int) balls.stream()
                .filter(ball -> Boolean.TRUE.equals(ball.getIsLegalDelivery()))
                .count();

        double runRate = legalBalls == 0
                ? 0.0
                : (totalRuns * 6.0) / legalBalls;

        String teamName = innings == 1
                ? match.getBattingFirst().getName()
                : match.getBowlingFirst().getName();

        String inningsStats = """
                Team: %s
                Innings: %d
                Total Runs: %d
                Wickets: %d
                Legal Balls: %d
                Overs: %d.%d
                Run Rate: %.2f
                """.formatted(
                teamName,
                innings,
                totalRuns,
                wickets,
                legalBalls,
                legalBalls / 6,
                legalBalls % 6,
                runRate
        );

        AIInningsSummaryService.InningsHighlights highlights =
                summaryService.generateHighlights(inningsStats);

        System.out.println("Generated innings highlights: " + highlights);

        if (highlights == null
                || highlights.highlightOne() == null
                || highlights.highlightTwo() == null
                || highlights.highlightThree() == null
                || highlights.highlightOne().isBlank()
                || highlights.highlightTwo().isBlank()
                || highlights.highlightThree().isBlank()) {

            throw new IllegalStateException(
                    "AI failed to generate exactly three valid highlights"
            );
        }

        AIInningsSummary savedSummary = persistenceService.saveSummary(
                matchId,
                innings,
                teamName,
                totalRuns,
                wickets,
                legalBalls,
                runRate,
                highlights.highlightOne(),
                highlights.highlightTwo(),
                highlights.highlightThree()
        );

        AIInningsSummaryEvent summaryEvent = new AIInningsSummaryEvent(
                "innings-summary",
                savedSummary.getId(),
                savedSummary.getInnings(),
                savedSummary.getTeamName(),
                savedSummary.getTotalRuns(),
                savedSummary.getWickets(),
                savedSummary.getLegalBalls(),
                savedSummary.getRunRate(),
                List.of(
                        savedSummary.getHighlightOne(),
                        savedSummary.getHighlightTwo(),
                        savedSummary.getHighlightThree()
                ),
                savedSummary.getCreatedAt()
        );

        redisEventPublisher.publish(
                matchId,
                "innings-summary",
                summaryEvent
        );
    }
}