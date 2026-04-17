package com.travel.service.vo;

import lombok.Data;

/**
 * 管理端「特色景点」统计：详情访问量来自 user_page_view（POI 维度，与 legacy 景点 POI 关联），
 * 收藏/打卡/评论与列表页统计口径一致（scenic 维度）。
 */
@Data
public class ScenicStatRowVO {
    private Long scenicId;
    private String name;
    private String shortAddress;
    private String coverImages;
    private Integer status;
    /** 关联 POI（legacy_scenic_id），用于详情浏览量；无迁移时为 null */
    private Long poiId;
    private Long detailViews;
    private Long favoriteCount;
    private Long checkinCount;
    private Long commentCount;
}
