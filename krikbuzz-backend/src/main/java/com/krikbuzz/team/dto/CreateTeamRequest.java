package com.krikbuzz.team.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateTeamRequest(

        @NotBlank(message = "Team name is required")
        String name,

        @NotBlank(message = "Short name is required")
        @Size(max = 10, message = "Short name cannot exceed 10 characters")
        String shortName,

        @NotBlank(message = "Country is required")
        String country

) {}