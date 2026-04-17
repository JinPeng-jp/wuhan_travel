package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Favorite {
    private Long id;
    private Long userId;
    private Long scenicId;
    private Long poiId;
    private LocalDateTime createTime;
    private String scenicName;
    private String location;
    private String poiCategoryCode;
    private String poiCategoryName;
}
