package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Checkin {
    private Long id;
    private Long userId;
    private Long scenicId;
    private Long poiId;
    private LocalDateTime createTime;
    /** 关联景点名称（列表查询时填充） */
    private String scenicName;
    /** 关联景点地址 */
    private String location;
}
