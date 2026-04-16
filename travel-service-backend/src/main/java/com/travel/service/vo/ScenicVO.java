package com.travel.service.vo;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class ScenicVO {
    private Long id;
    private String name;
    private String location;        // 详细地址
    private String shortAddress;    // 简短地址（首页展示）
    private String shortIntro;      // 简短介绍（首页展示）
    private String coverImage;
    private Integer favoriteCount;
    private Boolean isFavorited;
    /** 当前用户今日是否已在该景点打卡（用于详情页底部状态） */
    private Boolean checkedInToday;
    private List<String> images;
    private String playTime;
    private String description;       // 详细介绍
    /** GCJ-02，地图 markers；可为空 */
    private BigDecimal latitude;
    private BigDecimal longitude;
    private BigDecimal priceAmount;
    private String priceLabel;
}
