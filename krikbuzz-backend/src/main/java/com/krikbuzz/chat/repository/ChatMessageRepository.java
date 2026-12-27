
package com.krikbuzz.chat.repository;

import com.krikbuzz.chat.entity.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ChatMessageRepository
        extends JpaRepository<ChatMessage, UUID> {

    Page<ChatMessage> findByMatch_IdOrderByCreatedAtDesc(
            UUID matchId,
            Pageable pageable
    );
}
