package com.pierre.backend.controller;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.HttpHeaders;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pierre.backend.dto.LoginRequest;
import com.pierre.backend.dto.RegisterRequest;
import com.pierre.backend.service.AuthService;
import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/auth")
public class AuthController {
   
    @Autowired
    private AuthService authService;
    
    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@Valid @RequestBody RegisterRequest request) throws IOException {
        authService.register(request);

        return ResponseEntity.ok(Map.of("message", "Registration successful. Please check your email for verification instructions."));

    }
    
    @PostMapping("/verify-email/{token}")
    public ResponseEntity<Map<String, String>> verifyEmail(@PathVariable String token) {
        authService.verifyEmail(token);
        
      return  ResponseEntity.ok(Map.of("message", "Email verified successfully"));
         
        
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody LoginRequest request) {
       String token = authService.login(request);
       ResponseCookie cookie = ResponseCookie.from("authtoken", token)
            .httpOnly(true)
            .path("/")
            .maxAge(3600)
            .sameSite("Strict")
            .secure(false) // Setze auf true in Produktion
            .build();

        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString()).body(Map.of("message", "Login successful"));
    }

    
}
