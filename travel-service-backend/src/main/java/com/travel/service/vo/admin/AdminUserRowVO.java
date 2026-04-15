package com.travel.service.vo.admin;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AdminUserRowVO {
    private Long id;
    private String openidMasked;
    private String nickname;
    private String avatar;
    private Integer status;
    private LocalDateTime createTime;
}
