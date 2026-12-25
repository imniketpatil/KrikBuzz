package com.krikbuzz.chat.moderation;

import lombok.RequiredArgsConstructor;
import org.springframework.ai.moderation.ModerationModel;
import org.springframework.ai.moderation.ModerationPrompt;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ChatModerationService {

    private final ModerationModel moderationModel;

    public boolean isMessageFlagged(String text) {

        var response = moderationModel.call(
                new ModerationPrompt(text)
        );

        return response.getResult()
                .getOutput()
                .getResults()
                .get(0)
                .isFlagged();
    }
}