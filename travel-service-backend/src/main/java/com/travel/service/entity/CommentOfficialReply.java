package com.travel.service.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CommentOfficialReply {
    private Long id;
    private Long commentId;
    private Long adminUserId;
    private String content;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
