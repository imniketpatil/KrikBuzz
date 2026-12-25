package com.krikbuzz.ai.service;

import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AICommentaryService {

    private final ChatClient chatClient;

    public String generateCommentary(
            Integer innings,
            Integer overNumber,
            Integer deliveryInOver,
            String striker,
            String bowler,
            Integer batterRuns,
            Integer totalRuns,
            Boolean isWicket,
            String wicketType
    ) {

        String prompt = """
                You are a professional cricket commentator.

                Generate one short, engaging cricket commentary sentence
                based only on the following delivery information.

                Innings: %d
                Over: %d
                Delivery: %d
                Striker: %s
                Bowler: %s
                Batter runs: %d
                Total runs: %d
                Wicket: %s
                Wicket type: %s

                Rules:
                - Maximum 25 words.
                - Sound natural and exciting.
                - Never invent match events or player statistics.
                - If a wicket occurred, mention the dismissal.
                """.formatted(
                innings,
                overNumber,
                deliveryInOver,
                striker,
                bowler,
                batterRuns,
                totalRuns,
                isWicket,
                wicketType == null ? "None" : wicketType
        );

        return chatClient.prompt()
                .user(prompt)
                .call()
                .content();
    }
}