package com.travel.service.vo.admin;

import lombok.Data;

/**
 * 管理端统计汇总：含小程序全站四类指标 + 景点详情访问（辅助）+ 历史景点维度字段（兼容）。
 */
@Data
public class ScenicStatsSummaryVO {
    private Long allDetailViewsTotal;
    private Long allDetailViewsToday;
    private Long allDetailViewsLast7;

    /** 景点详情（SCENIC + 带 legacy 的 POI）访问，供下表/说明用 */
    private Long scenicDetailViewsTotal;
    private Long scenicDetailViewsToday;
    private Long scenicDetailViewsLast7;

    /** 玩转武汉 POI 收藏 + 攻略点赞（合并） */
    private Long favLikeTotal;
    private Long favLikeToday;
    private Long favLikeLast7;

    /** 玩转武汉：仅统计有 poi_id 的打卡 */
    private Long poiCheckinTotal;
    private Long poiCheckinToday;
    private Long poiCheckinLast7;

    /** POI 评论 + 攻略评论（status=1） */
    private Long appCommentTotal;
    private Long appCommentToday;
    private Long appCommentLast7;

    /** 以下为景点维度历史字段，供兼容或其它模块使用 */
    private Long favoriteTotal;
    private Long favoriteToday;
    private Long favoriteLast7;

    private Long checkinTotal;
    private Long checkinToday;
    private Long checkinLast7;

    private Long commentTotal;
    private Long commentToday;
    private Long commentLast7;
}
