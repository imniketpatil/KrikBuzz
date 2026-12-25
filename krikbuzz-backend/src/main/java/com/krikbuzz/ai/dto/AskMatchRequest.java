package com.krikbuzz.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AskMatchRequest(

        @NotBlank(message = "Question cannot be empty")
        @Size(max = 500, message = "Question cannot exceed 500 characters")
        String question

) {}