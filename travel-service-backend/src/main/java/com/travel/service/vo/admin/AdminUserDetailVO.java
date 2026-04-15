package com.travel.service.vo.admin;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AdminUserDetailVO {
    private Long id;
    /** 脱敏后的 openid */
    private String openidMasked;
    private String nickname;
    private String avatar;
    private Integer status;
    private String banReason;
    private LocalDateTime banUntil;
    private LocalDateTime createTime;
    private AdminUserStatsVO stats;
}
