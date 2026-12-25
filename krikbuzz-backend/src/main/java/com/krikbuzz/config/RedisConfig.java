package com.krikbuzz.config;

import com.krikbuzz.realtime.subscriber.RedisEventSubscriber;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.listener.adapter.MessageListenerAdapter;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {
    @Bean
    public ChannelTopic krikbuzzTopic() {
        return new ChannelTopic("krikbuzz:realtime");
    }

    @Bean
    public RedisMessageListenerContainer redisMessageListenerContainer(
            RedisConnectionFactory connectionFactory,
            MessageListenerAdapter listenerAdapter,
            ChannelTopic krikbuzzTopic) {

        RedisMessageListenerContainer container =
                new RedisMessageListenerContainer();

        container.setConnectionFactory(connectionFactory);
        container.addMessageListener(listenerAdapter, krikbuzzTopic);

        return container;
    }

    @Bean
    public MessageListenerAdapter messageListenerAdapter(
            RedisEventSubscriber subscriber) {

        MessageListenerAdapter adapter =
                new MessageListenerAdapter(subscriber, "receiveMessage");

        adapter.setSerializer(new StringRedisSerializer());

        return adapter;
    }
}