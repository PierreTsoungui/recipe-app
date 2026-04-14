package com.pierre.backend.service;
import org.springframework.stereotype.Service;

import com.pierre.backend.config.JwtService;
import com.pierre.backend.dto.UserDto;
import com.pierre.backend.dto.auth.LoginRequest;
import com.pierre.backend.dto.auth.RegisterRequest;
import com.pierre.backend.model.User;
import com.pierre.backend.repository.UserRepository;

import java.io.IOException;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
@Service
public class AuthService {

    
    private final PasswordEncoder passwordEncoder;  
    private final Logger logger = LoggerFactory.getLogger(AuthService.class);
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
        logger.info("User " + request.getUsername() + " registered successfully with email " + request.getEmail());
    }


    public void verifyEmail(String token) {
        String email = jwtService.validateToken(token,"EMAIL_VERIFICATION").getSubject();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Email verification failed"));

        if(user.isEnabled()) {
            throw new RuntimeException("Email verification failed");//  same message to prevent user enumeration
        }

        user.setEnabled (true);

        userRepository.save(user);
        logger.info("Email " + email + " verified successfully");
    }

    public UserDto login(LoginRequest request) {
        if (request.getUsername() == null || request.getPassword() == null) {
            throw new RuntimeException("Username and password must be provided");
        }

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        if (!user.isEnabled()) {
            throw new RuntimeException("Email not verified");
        }

        logger.info("User " + user.getUsername() + " logged in successfully");

        return convertToDto(user);
    }
    public UserDto getUser(Long id) {
       User user = userRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("User not found"));
       logger.info("User  geladen " + user.getUsername());
       return convertToDto(user);
    }
   public  UserDto convertToDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .role(user.getRole())
                .build();
    }

    public void resendVerificationToken(String email) throws IOException {
        Optional<User> userOp = userRepository.findByEmail(email);
            
        if(userOp.isPresent()){
            User user= userOp.get();
         if (user.isEnabled()) {
            throw new RuntimeException("Account is already verified");
        }

         String token = jwtService.generateEmailToken(email);
            emailService.sendVerificationEmail(email, user.getUsername(), token);
            logger.info("Verification email resent to {}", email);
        }
    }
   
}

