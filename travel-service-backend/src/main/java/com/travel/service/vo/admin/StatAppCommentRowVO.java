package com.travel.service.vo.admin;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class StatAppCommentRowVO {
    private Long id;
    private Long userId;
    private String userNickname;
    /** POI | STRATEGY */
    private String kind;
    private String targetTitle;
    private String contentPreview;
    /** 精选攻略 或 玩转武汉·分类名 */
    private String contentTypeLabel;
    private LocalDateTime createTime;
}
