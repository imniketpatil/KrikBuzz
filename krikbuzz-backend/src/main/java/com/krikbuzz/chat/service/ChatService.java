package com.krikbuzz.chat.service;

import com.krikbuzz.auth.repository.UserRepository;
import com.krikbuzz.chat.dto.ChatRequest;
import com.krikbuzz.chat.dto.ChatResponse;
import com.krikbuzz.chat.entity.ChatMessage;
import com.krikbuzz.chat.moderation.ChatModerationService;
import com.krikbuzz.chat.repository.ChatMessageRepository;
import com.krikbuzz.common.exceptions.GuideLineViolationError;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.realtime.dto.ChatMessageEvent;
import com.krikbuzz.realtime.event.ChatMessageCreatedEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final ChatRateLimiter chatRateLimiter;
    private final ChatModerationService chatModerationService;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public ChatResponse sendMessage(
            UUID matchId,
            UUID userId,
            ChatRequest request
    ) {

        // 1. Check rate limit
        if (!chatRateLimiter.isAllowed(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "You can send only 5 messages in 10 seconds."
            );
        }

        // 2. Check message using OpenAI moderation
        if (chatModerationService.isMessageFlagged(request.text())) {
            throw new GuideLineViolationError(
                    "Your message violates chat guidelines."
            );
        }

        // 3. Fetch user
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // 4. Fetch match
        var match = matchRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Match not found"));

        // 5. Create and save message
        ChatMessage chatMessage = new ChatMessage();
        chatMessage.setUser(user);
        chatMessage.setMatch(match);
        chatMessage.setText(request.text());

        ChatMessage savedMessage = chatMessageRepository.save(chatMessage);

        ChatMessageEvent chatEvent = new ChatMessageEvent(
                "chat",
                savedMessage.getId(),
                user.getId(),
                user.getName(),
                savedMessage.getText(),
                savedMessage.getCreatedAt()
        );

        eventPublisher.publishEvent(
                new ChatMessageCreatedEvent(
                        matchId,
                        chatEvent
                )
        );
        // 6. Return response
        return new ChatResponse(
                savedMessage.getId(),
                user.getId(),
                user.getName(),
                match.getId(),
                savedMessage.getText(),
                savedMessage.getCreatedAt()
        );
    }
}