package com.example.back_actualite_new.dto;

import com.example.back_actualite_new.entities.Role;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponseDTO {
    private String token;
    private String type = "Bearer";
    private Long userId;
    private String cin;
    private String email;
    private Role role;
    private String firstName;
    private String lastName;
}
