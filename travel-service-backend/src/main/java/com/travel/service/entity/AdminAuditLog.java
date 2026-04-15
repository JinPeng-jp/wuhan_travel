package com.travel.service.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AdminAuditLog {
    private Long id;
    private Long adminUserId;
    /** 列表联表查询填充，不入库 */
    private String adminDisplayName;
    private String action;
    private String resourceType;
    private Long resourceId;
    private String detailJson;
    private String ip;
    private LocalDateTime createTime;
}
