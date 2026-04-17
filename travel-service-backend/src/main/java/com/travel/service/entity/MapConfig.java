package com.travel.service.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class MapConfig {
    private Integer singleton;
    private String cityName;
    private BigDecimal centerLatitude;
    private BigDecimal centerLongitude;
    private Integer defaultScale;
    private LocalDateTime updatedAt;
}
