package com.krikbuzz.match.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public record MatchPageResponse<T>(
        List<T> content,
        long totalElements,
        int totalPages,
        int number,
        int size,
        boolean first,
        boolean last,
        boolean empty
) {
    public static <T> MatchPageResponse<T> from(Page<T> page) {
        return new MatchPageResponse<>(
                page.getContent(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.getNumber(),
                page.getSize(),
                page.isFirst(),
                page.isLast(),
                page.isEmpty()
        );
    }
}
