package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Feedback {
    private Long id;
    private Long userId;
    private String content;
    private LocalDateTime createTime;
}
