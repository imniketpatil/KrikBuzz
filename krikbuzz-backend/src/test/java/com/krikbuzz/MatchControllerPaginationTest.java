package com.krikbuzz;

import com.krikbuzz.ai.service.AIInningsSummaryQueryService;
import com.krikbuzz.auth.security.JwtAuthenticationFilter;
import com.krikbuzz.common.exceptions.BadRequestException;
import com.krikbuzz.common.exceptions.GlobalExceptionHandler;
import com.krikbuzz.config.SecurityConfig;
import com.krikbuzz.match.service.MatchResultService;
import com.krikbuzz.match.service.MatchService;
import com.krikbuzz.match.service.MatchSummaryService;
import com.krikbuzz.match.controller.MatchController;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(MatchController.class)
@Import({SecurityConfig.class, GlobalExceptionHandler.class})
class MatchControllerPaginationTest {

    @Autowired private MockMvc mockMvc;

    @MockitoBean private MatchService matchService;
    @MockitoBean private MatchResultService matchResultService;
    @MockitoBean private MatchSummaryService matchSummaryService;
    @MockitoBean private AIInningsSummaryQueryService inningsSummaryQueryService;
    @MockitoBean private JwtAuthenticationFilter jwtAuthenticationFilter;

    @BeforeEach
    void continueThroughMockedJwtFilter() throws Exception {
        doAnswer(invocation -> {
            invocation.<jakarta.servlet.FilterChain>getArgument(2).doFilter(
                    invocation.getArgument(0), invocation.getArgument(1)
            );
            return null;
        }).when(jwtAuthenticationFilter).doFilter(any(), any(), any());
    }

    @Test
    void preservesLegacyArrayWhenNoPaginationParametersAreProvided() throws Exception {
        when(matchService.getAllMatches()).thenReturn(java.util.List.of());

        mockMvc.perform(get("/api/matches").with(user("fan").roles("FAN")))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(content().json("[]"));

        verify(matchService).getAllMatches();
        verify(matchService, never()).getMatchesByStatus(anyString(), any(), any());
    }

    @Test
    void returnsPaginationMetadataForFan() throws Exception {
        when(matchService.getMatchesByStatus(eq("LIVE"), eq(0), eq(10)))
                .thenReturn(Page.empty(PageRequest.of(0, 10)));

        mockMvc.perform(get("/api/matches")
                        .param("status", "LIVE")
                        .param("page", "0")
                        .param("size", "10")
                        .with(user("fan").roles("FAN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.totalElements").value(0))
                .andExpect(jsonPath("$.totalPages").value(0))
                .andExpect(jsonPath("$.number").value(0))
                .andExpect(jsonPath("$.size").value(10))
                .andExpect(jsonPath("$.first").value(true))
                .andExpect(jsonPath("$.last").value(true))
                .andExpect(jsonPath("$.empty").value(true));

        verify(matchService, never()).getAllMatches();
    }

    @Test
    void routesUpcomingStatusToPaginatedImplementation() throws Exception {
        when(matchService.getMatchesByStatus(eq("UPCOMING"), eq(0), eq(10)))
                .thenReturn(Page.empty(PageRequest.of(0, 10)));

        mockMvc.perform(get("/api/matches")
                        .param("status", "UPCOMING")
                        .with(user("fan").roles("FAN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.number").value(0))
                .andExpect(jsonPath("$.size").value(10));

        verify(matchService, never()).getAllMatches();
    }

    @Test
    void allowsAdminToReadPaginatedMatches() throws Exception {
        when(matchService.getMatchesByStatus(eq("COMPLETED"), eq(0), eq(10)))
                .thenReturn(Page.empty(PageRequest.of(0, 10)));

        mockMvc.perform(get("/api/matches")
                        .param("status", "COMPLETED")
                        .param("page", "0")
                        .param("size", "10")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());

        verify(matchService, never()).getAllMatches();
    }

    @Test
    void rejectsInvalidStatusAsBadRequest() throws Exception {
        when(matchService.getMatchesByStatus(eq("INVALID"), eq(0), eq(10)))
                .thenThrow(new BadRequestException("Invalid status"));

        mockMvc.perform(get("/api/matches")
                        .param("status", "INVALID")
                        .param("page", "0")
                        .param("size", "10")
                        .with(user("fan").roles("FAN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value("BAD_REQUEST"))
                .andExpect(jsonPath("$.message").value("Invalid status"));

        verify(matchService, never()).getAllMatches();
    }

    @Test
    void rejectsNegativePageAsBadRequest() throws Exception {
        when(matchService.getMatchesByStatus(eq("LIVE"), eq(-1), eq(10)))
                .thenThrow(new BadRequestException("page must be greater than or equal to 0"));

        mockMvc.perform(get("/api/matches")
                        .param("status", "LIVE")
                        .param("page", "-1")
                        .param("size", "10")
                        .with(user("fan").roles("FAN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value("BAD_REQUEST"));

        verify(matchService, never()).getAllMatches();
    }

    @Test
    void rejectsZeroSizeAsBadRequest() throws Exception {
        when(matchService.getMatchesByStatus(eq("LIVE"), eq(0), eq(0)))
                .thenThrow(new BadRequestException("size must be greater than 0"));

        mockMvc.perform(get("/api/matches")
                        .param("status", "LIVE")
                        .param("page", "0")
                        .param("size", "0")
                        .with(user("fan").roles("FAN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value("BAD_REQUEST"));
    }

    @Test
    void rejectsSizeOverMaximumAsBadRequest() throws Exception {
        when(matchService.getMatchesByStatus(eq("COMPLETED"), eq(0), eq(51)))
                .thenThrow(new BadRequestException("size must not exceed 50"));

        mockMvc.perform(get("/api/matches")
                        .param("status", "COMPLETED")
                        .param("page", "0")
                        .param("size", "51")
                        .with(user("fan").roles("FAN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value("BAD_REQUEST"));
    }

    @Test
    void rejectsPaginationParametersWithoutStatus() throws Exception {
        mockMvc.perform(get("/api/matches")
                        .param("page", "0")
                        .param("size", "10")
                        .with(user("fan").roles("FAN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("status is required when page or size is specified"));

        verify(matchService, never()).getAllMatches();
    }

    @Test
    void rejectsSizeWithoutStatusAsBadRequest() throws Exception {
        mockMvc.perform(get("/api/matches")
                        .param("size", "10")
                        .with(user("fan").roles("FAN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value("BAD_REQUEST"));
    }

    @Test
    void rejectsNonIntegerPageWithBadRequest() throws Exception {
        mockMvc.perform(get("/api/matches")
                        .param("status", "LIVE")
                        .param("page", "abc")
                        .with(user("fan").roles("FAN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void deniesUnauthenticatedReads() throws Exception {
        mockMvc.perform(get("/api/matches").param("status", "LIVE"))
                .andExpect(status().isForbidden());
    }
}
