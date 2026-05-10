package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AIMessage {
    private Long id;
    private Long conversationId;
    private String role; // user / assistant / system
    private String content;
    private Integer tokens;
    private String model;
    private String sources; // JSON string
    private Integer feedback; // -1/0/1
    private String feedbackText;
    private LocalDateTime createdAt;
}