package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Comment {
    private Long id;
    private Long userId;
    private Long scenicId;
    private String content;
    private LocalDateTime createTime;
    
    // For VO / 列表
    private String nickname;
    private String avatar;
    private String scenicName;
}
