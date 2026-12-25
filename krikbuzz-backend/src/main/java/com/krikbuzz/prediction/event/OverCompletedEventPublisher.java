package com.krikbuzz.prediction.event;

import com.krikbuzz.config.RabbitMQConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;

@Slf4j
@Component
@RequiredArgsConstructor
public class OverCompletedEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishOverCompletedEvent(OverCompletedEvent event) {
        log.info("Publishing over completed event to RabbitMQ");
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.MATCH_EVENTS_EXCHANGE,
                RabbitMQConfig.OVER_COMPLETED_ROUTING_KEY,
                event
        );

        log.info(
                "Published over completed event. Match: {}, Innings: {}, Over: {}",
                event.matchId(),
                event.innings(),
                event.overNumber()
        );
    }
}