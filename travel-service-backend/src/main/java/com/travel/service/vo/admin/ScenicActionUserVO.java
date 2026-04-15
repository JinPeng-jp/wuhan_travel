package com.travel.service.vo.admin;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ScenicActionUserVO {
    private Long userId;
    private String nickname;
    /** 脱敏 openid */
    private String openidMasked;
    private LocalDateTime createTime;
}
