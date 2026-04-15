package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Feedback {
    private Long id;
    private Long userId;
    private String content;
    /** 0 待处理 1 处理中 2 已关闭 */
    private Integer status;
    private Long handlerAdminId;
    private String handleRemark;
    private LocalDateTime handledAt;
    private LocalDateTime createTime;

    /** 管理端列表：用户昵称 */
    private String userNickname;
}
