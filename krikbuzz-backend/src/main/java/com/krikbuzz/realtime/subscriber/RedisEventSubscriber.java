package com.krikbuzz.realtime.subscriber;

import com.krikbuzz.realtime.dto.*;
import com.krikbuzz.realtime.handler.BallWebSocketHub;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class RedisEventSubscriber {

    private final ObjectMapper objectMapper;
    private final BallWebSocketHub webSocketHub;

    public void receiveMessage(String message) {
        log.info("Redis subscriber received: {}", message);
        try {
            RedisEventEnvelope envelope =
                    objectMapper.readValue(message, RedisEventEnvelope.class);

            UUID matchId = envelope.matchId();
            JsonNode payload = envelope.payload();

            Object event = switch (envelope.eventType()) {

                case "ball" ->
                        objectMapper.readValue(payload.toString(), BallMessage.class);

                case "chat" ->
                        objectMapper.readValue(payload.toString(), ChatMessageEvent.class);

                case "commentary" ->
                        objectMapper.readValue(payload.toString(), AICommentaryEvent.class);

                case "innings-summary" ->
                        objectMapper.readValue(
                                payload.toString(),
                                AIInningsSummaryEvent.class
                        );

                case "match-completed" ->
                        objectMapper.readValue(
                                payload.toString(),
                                MatchCompletedMessage.class
                        );

                default -> {
                    log.warn("Unknown Redis event type: {}", envelope.eventType());
                    yield null;
                }
            };

            log.info(
                    "Broadcasting {} event for match {}",
                    envelope.eventType(),
                    matchId
            );
            if (event != null) {
                webSocketHub.broadcastEvent(matchId, event);
            }
            log.info("Redis event broadcast completed");


        } catch (Exception exception) {
            log.error("Failed to process Redis message: {}", message, exception);
        }
    }

    private record RedisEventEnvelope(
            UUID matchId,
            String eventType,
            JsonNode payload
    ) {}
}