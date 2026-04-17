package com.travel.service.vo;

import lombok.Data;

/**
 * 攻略列表卡片（首页 / 列表页）。
 */
@Data
public class StrategyListItemVO {
    private Long id;
    private String title;
    private String summary;
    private String coverImage;
    private String authorName;
    private String tag;
    private Integer likeCount;
    /** yyyy-MM-dd */
    private String publishedAt;
}
