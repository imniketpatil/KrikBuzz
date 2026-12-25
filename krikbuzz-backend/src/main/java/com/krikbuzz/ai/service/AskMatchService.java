package com.krikbuzz.ai.service;

import com.krikbuzz.ai.dto.AskMatchResponse;
import com.krikbuzz.ai.tool.MatchStatisticsTools;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AskMatchService {

    private final ChatClient chatClient;
    private final MatchStatisticsService matchStatisticsService;

    public AskMatchResponse askMatch(UUID matchId, String question) {

        // Create tools specifically for this match request
        MatchStatisticsTools tools = new MatchStatisticsTools(
                matchId,
                matchStatisticsService
        );

        String answer = chatClient.prompt()
                .system("""
                        You are Krikbuzz AI, a cricket match assistant.
            
                        Always use available tools to retrieve actual match information.
                    
                        Important rules:
                    
                        1. The tool results are the source of truth.
                        2. Never contradict the match status or result returned by tools.
                        3. If status is COMPLETED, describe the match as completed.
                        4. Never describe a completed match as currently live.
                        5. If a winner and resultDescription are provided,
                           use them exactly.
                        6. Never independently calculate or invent scores,
                           targets, wickets or player statistics when tool data
                           already provides them.
                        7. If information is unavailable, say so.
                        8. Keep answers concise.
                        """)
                .user(question)
                .tools(tools)
                .call()
                .content();

        return new AskMatchResponse(answer);
    }
}