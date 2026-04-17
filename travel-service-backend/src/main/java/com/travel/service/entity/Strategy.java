package com.travel.service.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Strategy {
    private Long id;
    private String title;
    private String summary;
    private String coverImage;
    private String authorName;
    private String tag;
    private String content;
    private Integer likeCount;
    private Integer status;
    private LocalDateTime publishedAt;
    private LocalDateTime createTime;
}
