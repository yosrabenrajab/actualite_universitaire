package com.example.back_actualite_new.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDTO {
    private Long id;
    private Long userId;
    private Long newsId;
    private String title;
    private String message;
    private Boolean isRead;
    private LocalDateTime createdAt;
}
