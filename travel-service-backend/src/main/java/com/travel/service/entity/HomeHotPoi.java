package com.travel.service.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class HomeHotPoi {
    private Long id;
    private Long poiId;
    private String slotTag;
    private Integer slotOrder;
    private LocalDateTime effectiveFrom;
    private LocalDateTime effectiveTo;
    private Integer status;
    private LocalDateTime createTime;

    private transient String poiName;
    private transient String coverImage;
    /** 玩转武汉主分类名称（poi_spot.category_id → poi_category） */
    private transient String categoryName;
}
