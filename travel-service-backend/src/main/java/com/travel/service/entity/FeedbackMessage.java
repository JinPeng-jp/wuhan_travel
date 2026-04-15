package com.travel.service.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class FeedbackMessage {
    private Long id;
    private Long feedbackId;
    /** USER | ADMIN */
    private String sender;
    /** COMPLAINT | ADMIN_REPLY | USER_UNSATISFIED */
    private String kind;
    private String body;
    private LocalDateTime createTime;
}
