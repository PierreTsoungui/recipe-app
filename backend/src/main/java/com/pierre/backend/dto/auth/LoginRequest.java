package com.pierre.backend.dto.auth;

import lombok.Getter;

@Getter
public class LoginRequest {
    private String username;
    private String password;
}
