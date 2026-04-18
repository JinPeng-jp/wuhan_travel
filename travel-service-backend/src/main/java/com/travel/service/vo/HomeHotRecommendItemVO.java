package com.travel.service.vo;

import lombok.Data;

import java.math.BigDecimal;

/**
 * 小程序首页「热门推荐」横滑卡片（与管理端 home_hot_poi 槽位一致）。
 */
@Data
public class HomeHotRecommendItemVO {
    private Long poiId;
    private String name;
    /** 首图 URL */
    private String coverImage;
    /** 运营角标，可为空 */
    private String slotTag;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private BigDecimal ratingAvg;
    /** 由景点迁移来的 POI 可关联旧详情；小程序优先走 POI 详情 */
    private Long legacyScenicId;
    /** 玩转武汉分类（列表筛选） */
    private String categoryCode;
    private String categoryName;
}
