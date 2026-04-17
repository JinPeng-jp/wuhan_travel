package com.travel.service.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PoiCategory {
    private Long id;
    private String code;
    private String name;
    private String iconKey;
    private String iconUrl;
    private String mapIconUrl;
    private Integer sortOrder;
    private Integer status;
    private LocalDateTime createTime;
}
