package com.example.back_actualite_new.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateNewsRequestDTO {
    private String titre;
    private String description;
    private Long categoryId;
    private Boolean isPinned;
    private String fileUrl;
}
