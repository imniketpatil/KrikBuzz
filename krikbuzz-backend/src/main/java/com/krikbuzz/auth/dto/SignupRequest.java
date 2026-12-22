
package com.krikbuzz.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SignupRequest(

        @NotBlank(message = "Name cannot be blank")
        @Size(max = 100, message = "Name cannot exceed 100 characters")
        String name,

        @NotBlank(message = "Email cannot be blank")
        @Email(message = "Please provide a valid email")
        @Size(max = 150)
        String email,

        @NotBlank(message = "Password cannot be blank")
        @Size(min = 8, max = 72,
                message = "Password must contain between 8 and 72 characters")
        String password

) {}
