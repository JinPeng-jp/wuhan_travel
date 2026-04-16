package com.travel.service.vo;

import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.List;

/**
 * POI 详情页：在 {@link PoiCardVO} 基础上增加轮播图、收藏/打卡态与介绍区块标题。
 */
@Data
@EqualsAndHashCode(callSuper = true)
public class PoiDetailVO extends PoiCardVO {
    /** 详情轮播图 URL 列表 */
    private List<String> images;
    /** 详情区「景点介绍」类标题 */
    private String introSectionTitle;
    /** 时间行前缀：建议游玩 / 建议停留 等 */
    private String visitTimePrefix;
    private Integer favoriteCount;
    private Boolean isFavorited;
    private Boolean checkedInToday;
}
