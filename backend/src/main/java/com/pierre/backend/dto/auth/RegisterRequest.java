package com.pierre.backend.dto.auth;

import com.pierre.backend.validator.StrongPassword;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {
    @NotBlank( message = "Username is required"
    )
    @Size(min = 3, max = 20, message = "Username must be between 3 and 20 characters")
    @Pattern(
            regexp = "^(?=.*[A-Za-zÀ-ÖØ-öø-ÿ])[A-Za-zÀ-ÖØ-öø-ÿ0-9'-]+$",
            message = "Name muss mindestens einen Buchstaben enthalten und darf nur Buchstaben, Zahlen, Bindestriche oder Apostrophe enthalten"
    )
    private String username;
    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;
    @StrongPassword
    private String password;
    @Pattern(regexp = "READER|WRITER", message = "Role must be READER or WRITER")
    private String role = "READER";

  
}