package com.example.back_actualite_new.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NewsDTO {
    private Long id;
    private String titre;
    private String description;
    private Long categoryId;
    private String categoryName;
    private Long publisherId;
    private String publisherName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean isPinned;
    private Integer viewsCount;
    private Integer likesCount;
    private String fileUrl;
    private Boolean isActive;
}
