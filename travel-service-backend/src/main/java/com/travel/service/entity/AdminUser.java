package com.travel.service.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AdminUser {
    private Long id;
    private String username;
    private String passwordHash;
    private String displayName;
    /** 1 启用 0 禁用 */
    private Integer status;
    private LocalDateTime lastLoginAt;
    private LocalDateTime createTime;
}
