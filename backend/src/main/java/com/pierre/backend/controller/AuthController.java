package com.pierre.backend.controller;

import java.io.IOException;
import java.util.Map;
import java.util.logging.Logger;

import com.pierre.backend.config.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pierre.backend.dto.UserDto;
import com.pierre.backend.dto.auth.LoginRequest;
import com.pierre.backend.dto.auth.RegisterRequest;
import com.pierre.backend.dto.auth.ResendVerificationRequest;
import com.pierre.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;






@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {
   
   private static final Logger logger = Logger.getLogger(AuthController.class.getName());

    private  final AuthService authService;

    private  final  JwtService jwtService;
    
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
    // Controller
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest request) {
        logger.info("Received login request for username: " + request.getUsername());

        UserDto user = authService.login(request);

        String token = jwtService.generateLoginToken(user.getId(), user.getRole());

        ResponseCookie cookie = ResponseCookie.from("authtoken", token)
                .httpOnly(true)
                .path("/")
                .maxAge(3600)
                .sameSite("Strict")
                .secure(false)
                .build();

        Map<String, Object> response = Map.of(
                "success", true,
                "message", "Login successful",
                "user", user
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(response);
    }




   
    @GetMapping("/me")
    public UserDto getCurrentUser(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        logger.info("Current user id: " + userId);
        return authService.getUser(userId);
    }



    @PostMapping("/resend-verification-email")
  public ResponseEntity<Map<String, String>> resendVerificationEmail(@Valid @RequestBody ResendVerificationRequest request)throws IOException {
     authService.resendVerificationToken(request.getEmail());
     return ResponseEntity.ok(
        Map.of("message", "If the account exists, a verification email has been sent.")
    );
  }
  @PostMapping("/logout")
  public ResponseEntity<Map<String, String>> logout( ) {
    ResponseCookie cookie = ResponseCookie.from("authtoken", "")
            .httpOnly(true)
            .path("/")
            .maxAge(0)
            .sameSite("Strict")
            .secure(false)
            .build();

    return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(Map.of("message", "Logout successful"));
  }

}