package com.example.back_actualite_new.dto;

import com.example.back_actualite_new.entities.Role;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SignupRequestDTO {
    private String firstName;
    private String lastName;
    private String cin;
    private String email;
    private String password;
    private Role role;
}
