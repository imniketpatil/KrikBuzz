package com.krikbuzz.realtime.publisher;

import com.krikbuzz.realtime.event.ChatMessageCreatedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class ChatWebSocketPublisher {

    private final RedisEventPublisher redisEventPublisher;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishChatMessage(ChatMessageCreatedEvent event) {

        redisEventPublisher.publish(
                event.matchId(),
                "chat",
                event.chatMessage()
        );

        log.info(
                "Published chat message to Redis for match {}",
                event.matchId()
        );
    }
}