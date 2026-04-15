package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Feedback {
    private Long id;
    private Long userId;
    private String content;
    /** 0 待处理；1 已回复待用户确认满意；2 已结束 */
    private Integer status;
    private Long handlerAdminId;
    /** 管理端内部备注（不对用户必填展示） */
    private String handleRemark;
    private LocalDateTime handledAt;
    /** 管理员对用户的公开回复（小程序可见） */
    private String adminReply;
    private LocalDateTime adminRepliedAt;
    /** 1 用户已点击满意 */
    private Integer userSatisfied;
    private LocalDateTime userSatisfiedAt;
    /** 用户点击「不满意」的时间（工单退回待处理） */
    private LocalDateTime userUnsatisfiedAt;
    /** 用户不满意时的补充说明（可选） */
    private String userUnsatisfiedNote;
    private LocalDateTime createTime;

    /** 管理端列表：用户昵称 */
    private String userNickname;
}
