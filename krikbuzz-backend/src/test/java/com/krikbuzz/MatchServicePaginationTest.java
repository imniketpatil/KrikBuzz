package com.krikbuzz;

import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.common.exceptions.BadRequestException;
import com.krikbuzz.match.dto.MatchPageResponse;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.MatchPlayingXIRepository;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.match.service.MatchService;
import com.krikbuzz.match.service.MatchStateManager;
import com.krikbuzz.match.service.MatchStatePersistenceService;
import com.krikbuzz.match.service.TossService;
import com.krikbuzz.team.repository.TeamRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MatchServicePaginationTest {

    @Mock private MatchRepository matchRepository;
    @Mock private MatchStateManager matchStateManager;
    @Mock private TeamRepository teamRepository;
    @Mock private TossService tossService;
    @Mock private MatchPlayingXIRepository playingXIRepository;
    @Mock private MatchStatePersistenceService matchStatePersistenceService;

    @InjectMocks private MatchService matchService;

    @ParameterizedTest
    @EnumSource(MatchStatus.class)
    void filtersEachSupportedStatusAtDatabasePageBoundary(MatchStatus status) {
        when(matchRepository.findAllByStatus(eq(status), any(Pageable.class)))
                .thenReturn(Page.empty(PageRequest.of(0, 10)));

        Page<Match> result = matchService.getMatchesByStatus(status.name(), 0, 10);

        assertTrue(result.isEmpty());
        ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
        verify(matchRepository).findAllByStatus(eq(status), pageable.capture());
        assertEquals(0, pageable.getValue().getPageNumber());
        assertEquals(10, pageable.getValue().getPageSize());
        assertEquals(Sort.Direction.ASC, pageable.getValue().getSort().getOrderFor("scheduledAt").getDirection());
        assertEquals(Sort.Direction.ASC, pageable.getValue().getSort().getOrderFor("id").getDirection());
    }

    @Test
    void appliesDefaultsAndAllowsMaximumSize() {
        when(matchRepository.findAllByStatus(eq(MatchStatus.LIVE), any(Pageable.class)))
                .thenReturn(Page.empty(PageRequest.of(0, 50)));

        matchService.getMatchesByStatus("live", null, 50);

        ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
        verify(matchRepository).findAllByStatus(eq(MatchStatus.LIVE), pageable.capture());
        assertEquals(0, pageable.getValue().getPageNumber());
        assertEquals(50, pageable.getValue().getPageSize());
    }

    @Test
    void returnsPageMetadataForBoundaryPage() {
        Match match = new Match();
        when(matchRepository.findAllByStatus(eq(MatchStatus.COMPLETED), any(Pageable.class)))
                .thenAnswer(invocation -> new PageImpl<>(
                        List.of(match), invocation.getArgument(1), 5
                ));

        MatchPageResponse<Match> response = MatchPageResponse.from(
                matchService.getMatchesByStatus("COMPLETED", 2, 2)
        );

        assertEquals(1, response.content().size());
        assertEquals(5, response.totalElements());
        assertEquals(3, response.totalPages());
        assertEquals(2, response.number());
        assertEquals(2, response.size());
        assertFalse(response.first());
        assertTrue(response.last());
        assertFalse(response.empty());
    }

    @Test
    void emptyResultHasPageMetadata() {
        when(matchRepository.findAllByStatus(eq(MatchStatus.UPCOMING), any(Pageable.class)))
                .thenReturn(Page.empty(PageRequest.of(0, 10)));

        MatchPageResponse<Match> response = MatchPageResponse.from(
                matchService.getMatchesByStatus("UPCOMING", null, null)
        );

        assertTrue(response.content().isEmpty());
        assertEquals(0, response.totalElements());
        assertEquals(0, response.totalPages());
        assertEquals(0, response.number());
        assertEquals(10, response.size());
        assertTrue(response.first());
        assertTrue(response.last());
        assertTrue(response.empty());
    }

    @Test
    void rejectsInvalidStatus() {
        assertBadRequest("INVALID", 0, 10, "Allowed values");
    }

    @Test
    void rejectsMissingStatus() {
        assertBadRequest(" ", 0, 10, "status is required");
    }

    @Test
    void rejectsNegativePage() {
        assertBadRequest("LIVE", -1, 10, "page must be greater than or equal to 0");
    }

    @Test
    void rejectsNonPositiveSize() {
        assertBadRequest("LIVE", 0, 0, "size must be greater than 0");
        assertBadRequest("LIVE", 0, -1, "size must be greater than 0");
    }

    @Test
    void rejectsSizeGreaterThanMaximum() {
        assertBadRequest("LIVE", 0, 51, "size must not exceed 50");
    }

    private void assertBadRequest(String status, Integer page, Integer size, String message) {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> matchService.getMatchesByStatus(status, page, size)
        );
        assertTrue(exception.getMessage().contains(message));
        verifyNoInteractions(matchRepository);
    }
}
