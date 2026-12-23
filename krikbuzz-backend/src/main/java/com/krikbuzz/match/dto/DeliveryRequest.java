
package com.krikbuzz.match.dto;

import com.krikbuzz.common.enums.BoundaryType;
import com.krikbuzz.common.enums.ExtraType;
import com.krikbuzz.common.enums.WicketType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record DeliveryRequest(

        @NotNull
        @Min(1)
        @Max(2)
        Integer innings,

        @NotBlank
        String striker,

        @NotBlank
        String nonStriker,

        @NotBlank
        String bowler,

        @NotNull
        @Min(0)
        Integer batterRuns,

        @NotNull
        @Min(0)
        Integer wideRuns,

        @NotNull
        @Min(0)
        Integer noBallRuns,

        @NotNull
        @Min(0)
        Integer byeRuns,

        @NotNull
        @Min(0)
        Integer legByeRuns,

        @NotNull
        @Min(0)
        Integer penaltyRuns,

        @NotNull
        @Min(0)
        Integer completedRuns,

        @NotNull
        BoundaryType boundaryType,

        boolean isWicket,

        WicketType wicketType,

        String dismissedBatter

) {}
