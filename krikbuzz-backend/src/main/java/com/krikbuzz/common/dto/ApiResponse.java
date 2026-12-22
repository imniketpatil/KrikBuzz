package com.krikbuzz.common.dto;

import lombok.*;

import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class ApiResponse<T> {
    private String message;
    private String status;
    private T data;
    private LocalDateTime timestamp;
    private boolean success;
}
