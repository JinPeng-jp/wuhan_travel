package com.travel.service.vo.admin;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class StatPageViewRowVO {
    private Long id;
    private Long userId;
    private String userNickname;
    private String targetType;
    private Long targetId;
    private String targetTitle;
    /** 展示用：活动日历 / 精选攻略 / 玩转武汉·分类名 / 反馈与投诉 等 */
    private String contentTypeLabel;
    private LocalDateTime createTime;
}
