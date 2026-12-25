package com.krikbuzz.realtime.handler;

import com.krikbuzz.match.entity.Ball;
import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.realtime.dto.AICommentaryEvent;
import com.krikbuzz.realtime.dto.BallMessage;
import com.krikbuzz.realtime.dto.ChatMessageEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class BallWebSocketHub {

    private final ObjectMapper objectMapper;
    private final BallRepository ballRepository;

    private final ConcurrentHashMap<UUID, Set<WebSocketSession>> sessions =
            new ConcurrentHashMap<>();

    private final ConcurrentHashMap<UUID, Object> matchLocks =
            new ConcurrentHashMap<>();

    public void broadcastChat(UUID matchId, ChatMessageEvent chatMessage) {

        Object lock = matchLocks.computeIfAbsent(matchId, id -> new Object());

        synchronized (lock) {

            Set<WebSocketSession> matchSessions = sessions.get(matchId);

            if (matchSessions == null || matchSessions.isEmpty()) {
                return;
            }

            for (WebSocketSession session : matchSessions) {

                if (!session.isOpen()) {
                    remove(matchId, session);
                    continue;
                }

                try {
                    String payload = objectMapper.writeValueAsString(chatMessage);

                    synchronized (session) {
                        session.sendMessage(new TextMessage(payload));
                    }

                } catch (IOException exception) {
                    log.error(
                            "Failed to send chat message to session {}",
                            session.getId(),
                            exception
                    );

                    remove(matchId, session);
                }
            }
        }
    }

    public void registerAndReplay(
            UUID matchId,
            WebSocketSession session,
            long since
    ) throws IOException {

        Object lock = matchLocks.computeIfAbsent(matchId, id -> new Object());

        synchronized (lock) {

            List<Ball> missedBalls =
                    ballRepository.findByMatchIdAndSeqGreaterThanOrderBySeqAsc(
                            matchId,
                            since
                    );

            for (Ball ball : missedBalls) {
                send(session, toMessage(ball));
            }

            sessions.computeIfAbsent(
                    matchId,
                    id -> ConcurrentHashMap.newKeySet()
            ).add(session);

            log.info(
                    "Session {} registered for match {} after replaying {} balls",
                    session.getId(),
                    matchId,
                    missedBalls.size()
            );
        }
    }

    public void remove(UUID matchId, WebSocketSession session) {

        Set<WebSocketSession> matchSessions = sessions.get(matchId);

        if (matchSessions != null) {
            matchSessions.remove(session);

            if (matchSessions.isEmpty()) {
                sessions.remove(matchId, matchSessions);
            }
        }
    }

    public void broadcast(UUID matchId, BallMessage ballMessage) {

        Object lock = matchLocks.computeIfAbsent(matchId, id -> new Object());

        synchronized (lock) {

            Set<WebSocketSession> matchSessions = sessions.get(matchId);

            if (matchSessions == null || matchSessions.isEmpty()) {
                return;
            }

            for (WebSocketSession session : matchSessions) {

                if (!session.isOpen()) {
                    remove(matchId, session);
                    continue;
                }

                try {
                    send(session, ballMessage);
                } catch (IOException exception) {
                    log.error("Failed to send ball to session {}", session.getId(), exception);
                    remove(matchId, session);
                }
            }
        }
    }

    private void send(
            WebSocketSession session,
            Object message
    ) throws IOException {

        String payload = objectMapper.writeValueAsString(message);

        synchronized (session) {
            session.sendMessage(new TextMessage(payload));
        }
    }

    private BallMessage toMessage(Ball ball) {

        return new BallMessage(
                "ball",
                ball.getSeq(),
                ball.getInnings(),
                ball.getOverNumber(),
                ball.getDeliveryInOver(),
                ball.getStriker(),
                ball.getNonStriker(),
                ball.getBowler(),
                ball.getBatterRuns(),
                ball.getTotalRuns(),
                ball.getIsLegalDelivery(),
                ball.getIsWicket(),
                ball.getWicketType()
        );
    }

    public void broadcastCommentary(
            UUID matchId,
            AICommentaryEvent commentaryEvent
    ) {
        Object lock = matchLocks.computeIfAbsent(
                matchId,
                id -> new Object()
        );

        synchronized (lock) {

            Set<WebSocketSession> matchSessions = sessions.get(matchId);

            if (matchSessions == null || matchSessions.isEmpty()) {
                return;
            }

            for (WebSocketSession session : matchSessions) {

                if (!session.isOpen()) {
                    remove(matchId, session);
                    continue;
                }

                try {
                    send(session, commentaryEvent);

                } catch (IOException exception) {
                    log.error(
                            "Failed to send commentary to session {}",
                            session.getId(),
                            exception
                    );

                    remove(matchId, session);
                }
            }
        }
    }

    public void broadcastEvent(UUID matchId, Object event) {

        Object lock = matchLocks.computeIfAbsent(
                matchId,
                id -> new Object()
        );

        synchronized (lock) {

            Set<WebSocketSession> matchSessions = sessions.get(matchId);

            if (matchSessions == null || matchSessions.isEmpty()) {
                return;
            }

            for (WebSocketSession session : matchSessions) {

                if (!session.isOpen()) {
                    remove(matchId, session);
                    continue;
                }

                try {
                    send(session, event);

                } catch (IOException exception) {
                    log.error(
                            "Failed to broadcast event to session {}",
                            session.getId(),
                            exception
                    );

                    remove(matchId, session);
                }
            }
        }
    }
}