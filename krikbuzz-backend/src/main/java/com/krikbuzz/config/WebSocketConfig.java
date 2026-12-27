package com.krikbuzz.config;

import com.krikbuzz.realtime.handler.BallWebSocketHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketConfigurer {

    private final BallWebSocketHandler ballWebSocketHandler;

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry
                .addHandler(ballWebSocketHandler, "/ws")
                .setAllowedOriginPatterns("http://localhost:5173",
                        "https://krikbuzz-frontend-one.vercel.app");
    }
}