package com.krikbuzz.ai.service;

import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AIInningsSummaryService {

    private final ChatClient chatClient;

    public InningsHighlights generateHighlights(String inningsStats) {

        String prompt = """
                You are a professional cricket analyst.

                Generate exactly three interesting highlights
                based only on the following innings statistics.

                Innings statistics:
                %s

                Rules:
                - Return exactly three highlights.
                - Each highlight must be one concise sentence.
                - Use only the supplied statistics.
                - Never invent player performances or match events.
                - Do not repeat the same information.
                - If a statistic is unavailable, do not assume it.
                """.formatted(inningsStats);

        return chatClient.prompt()
                .user(prompt)
                .call()
                .entity(InningsHighlights.class);
    }

    public record InningsHighlights(
            String highlightOne,
            String highlightTwo,
            String highlightThree
    ) {
    }
}