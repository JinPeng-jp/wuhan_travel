package com.travel.service.entity;

import lombok.Data;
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
    private Integer isHot;
    private LocalDateTime createTime;
    
    // For VO expansion
    private transient List<String> images;
    private transient Integer favoriteCount;
    private transient Boolean isFavorited;
}
