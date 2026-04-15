package com.travel.service.vo.admin;

import lombok.Data;

import java.time.LocalDateTime;

/**
 * MyBatis 查询收藏/打卡用户时的中间行（含明文 openid，服务层再脱敏）。
 */
@Data
public class ScenicUserActionJoinRow {
    private Long userId;
    private String nickname;
    private String openid;
    private LocalDateTime createTime;
}
