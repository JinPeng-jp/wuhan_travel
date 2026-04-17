package com.travel.service.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class Activity {
    private Long id;
    private String title;
    private String tag;
    private String coverImage;
    private String venueName;
    private Long venuePoiId;
    private LocalDate eventDate;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private String description;
    private String feeHint;
    private String organizer;
    private String trafficTip;
    private Integer status;
    private Integer sortWeight;
    private LocalDateTime createTime;

    private BigDecimal venueLatitude;
    private BigDecimal venueLongitude;
}
