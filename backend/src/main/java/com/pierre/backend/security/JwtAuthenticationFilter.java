package com.pierre.backend.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;


import org.springframework.web.filter.OncePerRequestFilter;

import com.pierre.backend.config.JwtService;

import jakarta.servlet.http.Cookie;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
      @Autowired
      private  JwtService jwtService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String path = request.getRequestURI();
        if (path.equals("/api/auth/login")
                || path.equals("/api/auth/register")
                || path.startsWith("/api/auth/verify-email")
                || path.equals("/api/auth/resend-verification-email")) {
            filterChain.doFilter(request, response);
            return;
        }
         String token = getTokenFromCookie(request);
        if (token != null) {
            try {
                var  claims = jwtService.validateToken(token, "AUTH");
                String id = claims.getSubject();
                String role = claims.get("role", String.class);
              
                
                   UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            Long.valueOf(id), null, List.of(() -> "ROLE_" + role));
                  
                    if(SecurityContextHolder.getContext().getAuthentication() == null) {
                         SecurityContextHolder.getContext().setAuthentication(authToken);
                    }
                    
                
            } catch (Exception e) {
                logger.warn("Invalid or expired JWT token: " + e.getMessage());
                    SecurityContextHolder.clearContext();
                
                
            }
           
        }
         filterChain.doFilter(request, response);
    }

    private String getTokenFromCookie(HttpServletRequest request) {

        if (request.getCookies() == null) {
            return null;
        }
         return Arrays.stream(request.getCookies())
            .filter(cookie -> "authtoken".equals(cookie.getName()))
            .findFirst()
            .map(Cookie::getValue)
            .orElse(null);
        }


    }
