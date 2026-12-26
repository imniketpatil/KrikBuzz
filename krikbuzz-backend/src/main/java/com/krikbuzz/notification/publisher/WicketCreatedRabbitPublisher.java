package com.krikbuzz.notification.publisher;

import com.krikbuzz.config.RabbitMQConfig;
import com.krikbuzz.notification.event.WicketCreatedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;

@Slf4j
@Component
@RequiredArgsConstructor
public class WicketCreatedRabbitPublisher {

    private final RabbitTemplate rabbitTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishWicketCreated(WicketCreatedEvent event) {

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.MATCH_EVENTS_EXCHANGE,
                RabbitMQConfig.WICKET_CREATED_ROUTING_KEY,
                event
        );

        log.info(
                "Published wicket notification event. Match: {}, Batsman: {}",
                event.matchId(),
                event.batsmanName()
        );
    }
}