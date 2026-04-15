package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class User {
    private Long id;
    private String openid;
    private String nickname;
    private String avatar;
    /** 1 正常 0 封禁（后续管理端封禁接口使用） */
    private Integer status;
    private String banReason;
    private LocalDateTime banUntil;
    private LocalDateTime createTime;
}
