package com.krikbuzz.ai.event;

import com.krikbuzz.config.RabbitMQConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class InningsCompletedEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publish(InningsCompletedEvent event) {

        log.info(
                "Publishing innings completed event: matchId={}, innings={}",
                event.matchId(),
                event.innings()
        );

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.MATCH_EVENTS_EXCHANGE,
                RabbitMQConfig.INNINGS_COMPLETED_ROUTING_KEY,
                event
        );

        log.info("Innings completed event sent to RabbitMQ");
    }
}