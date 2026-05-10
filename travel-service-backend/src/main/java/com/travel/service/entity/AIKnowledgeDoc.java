package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AIKnowledgeDoc {
    private Long id;
    private String docType; // POI / ACTIVITY / STRATEGY / STAT / FAQ
    private Long refId;
    private String title;
    private String content;
    private Integer version;
    private LocalDateTime updatedAt;
}