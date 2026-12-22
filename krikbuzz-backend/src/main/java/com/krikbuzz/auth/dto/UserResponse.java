
package com.krikbuzz.auth.dto;

import com.krikbuzz.common.enums.Role;

import java.util.UUID;

public record UserResponse(
        UUID id,
        String name,
        String email,
        Role role
) {}
