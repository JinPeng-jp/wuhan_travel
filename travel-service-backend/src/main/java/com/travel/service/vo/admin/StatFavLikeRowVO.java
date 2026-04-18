package com.travel.service.vo.admin;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class StatFavLikeRowVO {
    private Long id;
    /** POI_FAVORITE | STRATEGY_LIKE */
    private String kind;
    private Long userId;
    private String userNickname;
    private String targetTitle;
    private Long refId;
    private LocalDateTime createTime;
}
