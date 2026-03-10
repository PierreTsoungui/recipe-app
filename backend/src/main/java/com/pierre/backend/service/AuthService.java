package com.pierre.backend.service;
import org.springframework.stereotype.Service;

import com.pierre.backend.config.JwtService;
import com.pierre.backend.dto.LoginRequest;
import com.pierre.backend.dto.RegisterRequest;
import com.pierre.backend.model.User;
import com.pierre.backend.repository.UserRepository;

import java.io.IOException;

import org.springframework.security.crypto.password.PasswordEncoder;
@Service
public class AuthService {

    
    private final PasswordEncoder passwordEncoder;  
    
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final EmailService emailService;    
    public AuthService(PasswordEncoder passwordEncoder, UserRepository userRepository, JwtService jwtService, EmailService emailService) {
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    public void register(RegisterRequest request) throws IOException {
       if(userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if(userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        // Create a new User entity and save it to the database
        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        
        userRepository.save(user);

        String token = jwtService.generateEmailToken(request.getEmail());

        emailService.sendVerificationEmail(request.getEmail(), request.getUsername(), token);
    }


    public void verifyEmail(String token) {
        String email = jwtService.validateToken(token,"EMAIL_VERIFICATION");
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Email verification failed"));

        if(user.isEnabled()) {
            throw new RuntimeException("Email verification failed");//  same message to prevent user enumeration
        }

        user.setEnabled (true);

        userRepository.save(user);
    }

    public String login(LoginRequest request) {
        if(request.getUsername()==null || request.getPassword()==null) {
            throw new RuntimeException("Username and password must be provided");
        }
         User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));
        if(!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }
         if(!user.isEnabled()) {
            throw new RuntimeException("Email not verified");
        }
       
        return  jwtService.generateLoginToken(user.getUsername(), user.getRole());

       
    }
}

