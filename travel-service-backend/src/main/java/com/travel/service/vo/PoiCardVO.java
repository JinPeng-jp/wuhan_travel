package com.travel.service.vo;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 小程序列表/详情卡片用 POI 视图（多品类共用）。
 */
@Data
public class PoiCardVO {
    private Long id;
    private String name;
    private String shortIntro;
    /** 门牌/商圈楼层等详细地址（与 scenic_spot.location 语义一致） */
    private String location;
    private String shortAddress;
    private String description;
    /** 首图 URL，由 cover_images 解析 */
    private String coverImage;
    private String coverImages;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String priceLabel;
    private BigDecimal priceAmount;
    /** 建议游玩/停留时长文案，与品类 profile 的 recommended_visit 互补 */
    private String playTime;
    private String categoryCode;

    private Integer hotelStarRating;
    private String hotelChainBrand;
    private String foodCuisineTags;
    private String foodPerCapitaHint;
    private String libraryLevel;
    private String libraryOpenHoursSummary;

    private String shopMallFormat;
    private String shopRecommendedVisit;
    private String museumLevel;
    private String museumCollectionTheme;
    private String museumRecommendedVisit;
    private String parkKind;
    private String parkRecommendedVisit;
    private String showVenueKind;
    private String showRecommendedVisit;
}
