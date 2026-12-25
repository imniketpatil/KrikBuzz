package com.krikbuzz.realtime.publisher;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;
import java.util.UUID;

@Component
public class RedisEventPublisher {

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final ChannelTopic krikbuzzTopic;

    public RedisEventPublisher(
            StringRedisTemplate redisTemplate,
            ObjectMapper objectMapper,
            ChannelTopic krikbuzzTopic) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
        this.krikbuzzTopic = krikbuzzTopic;
    }

    public void publish(UUID matchId, String eventType, Object event) {
        try {
            String message = objectMapper.writeValueAsString(
                    Map.of(
                            "matchId", matchId,
                            "eventType", eventType,
                            "payload", event
                    )
            );

            redisTemplate.convertAndSend(
                    krikbuzzTopic.getTopic(),
                    message
            );

        } catch (Exception e) {
            throw new RuntimeException("Failed to publish Redis event", e);
        }
    }
}