package com.travel.service.vo.admin;

import lombok.Data;

@Data
public class ScenicTrendPointVO {
    private String day;
    private Long scenicViews;
    private Long favorites;
    private Long checkins;
    private Long comments;
}
