package com.travel.service.vo.admin;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class StatPoiCheckinRowVO {
    private Long id;
    private Long userId;
    private String userNickname;
    private Long poiId;
    private String targetTitle;
    /** 玩转武汉·分类名 */
    private String contentTypeLabel;
    private LocalDateTime createTime;
}
