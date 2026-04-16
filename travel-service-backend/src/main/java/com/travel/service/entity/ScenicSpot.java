package com.travel.service.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ScenicSpot {
    private Long id;
    private String name;
    private String location;        // 详细地址（具体到xx路xx号）
    private String shortAddress;    // 简短地址（写到区为止）
    private String playTime;
    private String description;       // 详细介绍（约100字）
    private String shortIntro;        // 简短介绍（约10字，文雅）
    private String coverImages; // JSON string
    /** GCJ-02，地图/算距；可为空 */
    private BigDecimal latitude;
    private BigDecimal longitude;
    /** 门票等数值参考价；列表优先展示 priceLabel */
    private BigDecimal priceAmount;
    private String priceLabel;
    private Integer isHot;
    /** 1 上架 0 下架，用户端仅展示上架 */
    private Integer status;
    /** 列表排序权重，越大越靠前 */
    private Integer sortWeight;
    private LocalDateTime updatedAt;
    private Long updatedBy;
    private LocalDateTime createTime;
    
    // For VO expansion
    private transient List<String> images;
    /** 收藏人数（用户端详情 / 管理端列表） */
    private transient Integer favoriteCount;
    private transient Boolean isFavorited;
    /** 打卡记录条数（管理端列表） */
    private transient Integer checkinCount;
}
