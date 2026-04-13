package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Banner {
    private Long id;
    private String imageUrl;
    private Integer linkType;
    private Long linkId;
    private LocalDateTime createTime;
}
