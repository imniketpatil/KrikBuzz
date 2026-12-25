package com.krikbuzz.realtime.handler;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class BallWebSocketHandler extends TextWebSocketHandler {

    private static final String MATCH_ID_ATTRIBUTE = "matchId";

    private final BallWebSocketHub webSocketHub;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {

        try {
            Map<String, String> params = UriComponentsBuilder
                    .fromUri(session.getUri())
                    .build()
                    .getQueryParams()
                    .toSingleValueMap();

            String matchIdParam = params.get("matchId");
            String sinceParam = params.getOrDefault("since", "0");

            if (matchIdParam == null || matchIdParam.isBlank()) {
                session.close(CloseStatus.BAD_DATA);
                return;
            }

            UUID matchId = UUID.fromString(matchIdParam);
            long since = Long.parseLong(sinceParam);

            if (since < 0) {
                session.close(CloseStatus.BAD_DATA);
                return;
            }

            session.getAttributes().put(MATCH_ID_ATTRIBUTE, matchId);

            webSocketHub.registerAndReplay(matchId, session, since);

            log.info(
                    "WebSocket connected: session={}, matchId={}, since={}",
                    session.getId(),
                    matchId,
                    since
            );

        } catch (IllegalArgumentException exception) {
            log.warn("Invalid WebSocket connection parameters: {}", session.getId());
            session.close(CloseStatus.BAD_DATA);
        }
    }

    @Override
    public void afterConnectionClosed(
            WebSocketSession session,
            CloseStatus status
    ) {
        Object matchId = session.getAttributes().get(MATCH_ID_ATTRIBUTE);

        if (matchId instanceof UUID uuid) {
            webSocketHub.remove(uuid, session);
        }

        log.info("WebSocket disconnected: {}", session.getId());
    }
}