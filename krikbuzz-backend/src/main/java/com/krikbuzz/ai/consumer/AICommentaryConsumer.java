package com.krikbuzz.ai.consumer;

import com.krikbuzz.ai.entity.AICommentary;
import com.krikbuzz.ai.repository.AICommentaryRepository;
import com.krikbuzz.ai.service.AICommentaryService;
import com.krikbuzz.config.RabbitMQConfig;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.realtime.dto.AICommentaryEvent;
import com.krikbuzz.realtime.event.BallCreatedQueueEvent;
import com.krikbuzz.realtime.publisher.RedisEventPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AICommentaryConsumer {

    private final AICommentaryService aiCommentaryService;
    private final AICommentaryRepository commentaryRepository;
    private final MatchRepository matchRepository;
    private final RedisEventPublisher redisEventPublisher;

    @RabbitListener(queues = RabbitMQConfig.AI_COMMENTARY_QUEUE)
    public void consumeBallEvent(BallCreatedQueueEvent event) {

        log.info(
                "Generating AI commentary. Match: {}, Ball: {}",
                event.matchId(),
                event.seq()
        );

        if (commentaryRepository.existsByMatch_IdAndBallSeq(
                event.matchId(),
                event.seq()
        )) {
            log.info("Commentary already exists for ball {}", event.seq());
            return;
        }

        String commentary = aiCommentaryService.generateCommentary(
                event.innings(),
                event.overNumber(),
                event.deliveryInOver(),
                event.striker(),
                event.bowler(),
                event.batterRuns(),
                event.totalRuns(),
                event.isWicket(),
                event.wicketType()
        );

        AICommentary aiCommentary = new AICommentary();

        aiCommentary.setMatch(
                matchRepository.getReferenceById(event.matchId())
        );
        aiCommentary.setBallSeq(event.seq());
        aiCommentary.setCommentary(commentary);

        AICommentary savedCommentary =
                commentaryRepository.save(aiCommentary);

        AICommentaryEvent commentaryEvent = new AICommentaryEvent(
                "commentary",
                savedCommentary.getId(),
                savedCommentary.getBallSeq(),
                savedCommentary.getCommentary(),
                savedCommentary.getCreatedAt()
        );

        redisEventPublisher.publish(
                event.matchId(),
                "commentary",
                commentaryEvent
        );

        log.info(
                "AI commentary saved and published to Redis. Match: {}, Ball: {}",
                event.matchId(),
                event.seq()
        );
    }
}