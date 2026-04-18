package com.travel.service.vo;

import lombok.Data;

import java.math.BigDecimal;

/**
 * 活动日历列表 / 首页条：便于小程序直接渲染。
 */
@Data
public class ActivityListItemVO {
    private Long id;
    private String title;
    private String tag;
    private String coverImage;
    private String venueName;
    /** yyyy-MM-dd；日历展开时为具体出现日，详情无展开时可为空 */
    private String eventDate;
    /** 1=周一 … 7=周日 */
    private Integer cycleWeekday;
    /** 如「每周三」；仅详情/无具体 occurrence 时使用 */
    private String recurrenceLabel;
    /** HH:mm 或空 */
    private String startTime;
    private String endTime;
    /** 如 09:00–17:00 或 全天 */
    private String timeRangeLabel;
    private String summary;
    /** 详情页全文；列表接口可为空以减小体积 */
    private String description;
    private String feeHint;
    private String organizer;
    private String trafficTip;
    private BigDecimal latitude;
    private BigDecimal longitude;
}
