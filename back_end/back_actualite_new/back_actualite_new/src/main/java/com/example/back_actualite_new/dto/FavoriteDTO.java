package com.example.back_actualite_new.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FavoriteDTO {
    private Long id;
    private Long userId;
    private Long newsId;
    private String newsTitle;
    private LocalDateTime createdAt;
}
