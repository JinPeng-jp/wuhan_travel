package com.travel.service.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UserPageView {
    private Long id;
    private Long userId;
    /** SCENIC | POI | ACTIVITY | STRATEGY | FEEDBACK */
    private String targetType;
    private Long targetId;
    private Long clientTs;
    private LocalDateTime createTime;
}
