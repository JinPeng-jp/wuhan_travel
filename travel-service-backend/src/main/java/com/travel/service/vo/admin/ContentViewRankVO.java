package com.travel.service.vo.admin;

import lombok.Data;

/**
 * 管理端：按 user_page_view 聚合的详情浏览量排行（单条内容）。
 */
@Data
public class ContentViewRankVO {
    private Long refId;
    /** POI / SCENIC（玩转武汉合并榜）；活动、攻略可为空 */
    private String refKind;
    private String title;
    private String coverImage;
    private Long viewCount;
}
