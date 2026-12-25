package com.krikbuzz.realtime.publisher;

import com.krikbuzz.config.RabbitMQConfig;
import com.krikbuzz.realtime.event.BallCreatedEvent;
import com.krikbuzz.realtime.event.BallCreatedQueueEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;

@Slf4j
@Component
@RequiredArgsConstructor
public class BallCreatedRabbitPublisher {

    private final RabbitTemplate rabbitTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishBallCreated(BallCreatedEvent event) {

        var ball = event.ballMessage();

        BallCreatedQueueEvent queueEvent = new BallCreatedQueueEvent(
                event.matchId(),
                ball.seq(),
                ball.innings(),
                ball.overNumber(),
                ball.deliveryInOver(),
                ball.striker(),
                ball.nonStriker(),
                ball.bowler(),
                ball.batterRuns(),
                ball.totalRuns(),
                ball.isLegalDelivery(),
                ball.isWicket(),
                ball.wicketType() == null ? null : ball.wicketType().toString()
        );

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.MATCH_EVENTS_EXCHANGE,
                RabbitMQConfig.BALL_CREATED_ROUTING_KEY,
                queueEvent
        );

        log.info(
                "Published ball event for AI commentary. Match: {}, Seq: {}",
                event.matchId(),
                ball.seq()
        );
    }
}