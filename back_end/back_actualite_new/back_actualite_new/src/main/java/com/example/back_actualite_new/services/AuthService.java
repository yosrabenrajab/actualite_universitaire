package com.example.back_actualite_new.services;

import com.example.back_actualite_new.config.JwtTokenProvider;
import com.example.back_actualite_new.dto.AuthResponseDTO;
import com.example.back_actualite_new.dto.LoginRequestDTO;
import com.example.back_actualite_new.dto.SignupRequestDTO;
import com.example.back_actualite_new.entities.User;
import com.example.back_actualite_new.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private JwtTokenProvider jwtTokenProvider;
    
    public AuthResponseDTO signup(SignupRequestDTO signupRequest) {
        // Vérifier si l'utilisateur existe déjà
        if (userRepository.existsByCin(signupRequest.getCin())) {
            throw new RuntimeException("CIN already exists");
        }
        
        if (userRepository.existsByEmail(signupRequest.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        
        // Créer un nouvel utilisateur
        User user = User.builder()
                .cin(signupRequest.getCin())
                .firstName(signupRequest.getFirstName())
                .lastName(signupRequest.getLastName())
                .email(signupRequest.getEmail())
                .password(passwordEncoder.encode(signupRequest.getPassword()))
                .role(signupRequest.getRole())
                .isActive(true)
                .build();
        
        User savedUser = userRepository.save(user);
        
        // Générer le token JWT
        String token = jwtTokenProvider.generateToken(savedUser.getId(), savedUser.getCin(), savedUser.getRole().toString());
        
        return AuthResponseDTO.builder()
                .token(token)
                .type("Bearer")
                .userId(savedUser.getId())
                .cin(savedUser.getCin())
                .email(savedUser.getEmail())
                .role(savedUser.getRole())
                .firstName(savedUser.getFirstName())
                .lastName(savedUser.getLastName())
                .build();
    }
    
    public AuthResponseDTO login(LoginRequestDTO loginRequest) {
        Optional<User> userOptional = userRepository.findByCin(loginRequest.getCin());
        
        if (userOptional.isEmpty()) {
            throw new RuntimeException("User not found");
        }
        
        User user = userOptional.get();
        
        // Vérifier le mot de passe
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }
        
        // Vérifier si l'utilisateur est actif
        if (!user.getIsActive()) {
            throw new RuntimeException("User account is inactive");
        }
        
        // Générer le token JWT
        String token = jwtTokenProvider.generateToken(user.getId(), user.getCin(), user.getRole().toString());
        
        return AuthResponseDTO.builder()
                .token(token)
                .type("Bearer")
                .userId(user.getId())
                .cin(user.getCin())
                .email(user.getEmail())
                .role(user.getRole())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .build();
    }
}
