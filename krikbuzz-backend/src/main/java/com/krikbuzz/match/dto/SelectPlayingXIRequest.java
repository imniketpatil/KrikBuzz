package com.krikbuzz.match.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record SelectPlayingXIRequest(

        @NotNull
        @NotEmpty
        @Size(min = 11, max = 11)
        List<UUID> playerIds,

        @NotNull
        UUID captainId,

        @NotNull
        UUID wicketKeeperId

) {}