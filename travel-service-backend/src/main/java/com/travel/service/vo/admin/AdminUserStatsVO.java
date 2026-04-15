package com.travel.service.vo.admin;

import lombok.Data;

@Data
public class AdminUserStatsVO {
    private int favoriteCount;
    private int commentCount;
    private int checkinCount;
    private int feedbackCount;
}
