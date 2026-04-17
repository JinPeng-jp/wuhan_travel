package com.travel.service.controller.admin.payload;

import lombok.Data;

@Data
public class CommentStatusBody {
    private Integer status;
    private String hiddenReason;
}
