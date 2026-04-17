package com.travel.service.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class PoiSpot {
    private Long id;
    private Long categoryId;
    private String name;
    private String location;
    private String shortAddress;
    private String shortIntro;
    private String description;
    private String coverImages;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private BigDecimal priceAmount;
    private String priceLabel;
    private String playTime;
    private BigDecimal ratingAvg;
    private Integer isHot;
    private Integer status;
    private Integer sortWeight;
    private Long legacyScenicId;
    private LocalDateTime updatedAt;
    private Long updatedBy;
    private LocalDateTime createTime;

    /** 列表展示：品类 code */
    private transient String categoryCode;
    private transient String categoryName;
    private transient Integer favoriteCount;
    private transient Integer checkinCount;
}
