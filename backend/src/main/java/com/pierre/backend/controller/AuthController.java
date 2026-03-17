package com.pierre.backend.controller;

import com.pierre.backend.service.RecipeService;
import java.io.IOException;
import java.util.Map;
import java.util.logging.Logger;

import org.springframework.http.HttpHeaders;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pierre.backend.dto.auth.LoginRequest;
import com.pierre.backend.dto.auth.RegisterRequest;

import com.pierre.backend.service.AuthService;
import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/auth")
public class AuthController {
   
   private static Logger logger = Logger.getLogger(AuthController.class.getName());
    @Autowired
    private AuthService authService;
    
    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@Valid @RequestBody RegisterRequest request) throws IOException {

        logger.info("Received registration request for username: " + request.getUsername() + " and email: " + request.getEmail());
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
        logger.info("Received login request for username: " + request.getUsername());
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