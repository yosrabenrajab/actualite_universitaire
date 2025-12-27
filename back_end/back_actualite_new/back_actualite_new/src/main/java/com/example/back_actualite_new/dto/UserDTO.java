package com.example.back_actualite_new.dto;

import com.example.back_actualite_new.entities.Role;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {
    private Long id;
    private String cin;
    private String firstName;
    private String lastName;
    private String email;
    private Role role;
    private Boolean isActive;
}
