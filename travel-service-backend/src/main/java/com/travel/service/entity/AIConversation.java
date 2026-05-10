package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AIConversation {
    private Long id;
    private Long userId;
    private String title;
    private Integer status; // 1=活跃 0=归档
    private String meta;    // JSON string
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}