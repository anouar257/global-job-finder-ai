package com.globaljobfinder.auth.service;

import com.globaljobfinder.auth.dto.*;
import com.globaljobfinder.auth.entity.User;
import com.globaljobfinder.auth.exception.DuplicateEmailException;
import com.globaljobfinder.auth.exception.InvalidCredentialsException;
import com.globaljobfinder.auth.repository.UserRepository;
import com.globaljobfinder.auth.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.info("Attempting to register user with email: {}", request.getEmail());
        
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateEmailException("Email already exists");
        }
        
        User user = User.builder()
            .fullName(request.getFullName())
            .email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .role(User.Role.USER)
            .build();
        
        userRepository.save(user);
        log.info("User registered successfully: {}", user.getEmail());
        
        return buildAuthResponse(user);
    }
    
    public AuthResponse login(LoginRequest request) {
        log.info("Attempting login for email: {}", request.getEmail());
        
        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));
        
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }
        
        log.info("User logged in successfully: {}", user.getEmail());
        return buildAuthResponse(user);
    }
    
    public boolean validateToken(String token) {
        return jwtUtil.isTokenValid(token) && !jwtUtil.isTokenExpired(token);
    }
    
    public String extractEmailFromToken(String token) {
        return jwtUtil.extractEmail(token);
    }
    
    public String extractRoleFromToken(String token) {
        return jwtUtil.extractRole(token);
    }
    
    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtUtil.generateAccessToken(user.getEmail(), user.getRole().name());
        String refreshToken = jwtUtil.generateRefreshToken(user.getEmail());
        
        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .email(user.getEmail())
            .fullName(user.getFullName())
            .role(user.getRole().name())
            .expiresIn(jwtUtil.getAccessExpiration())
            .build();
    }
}
