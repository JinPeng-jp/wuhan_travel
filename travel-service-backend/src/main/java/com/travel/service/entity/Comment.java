package com.travel.service.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Comment {
    private Long id;
    private Long userId;
    private Long scenicId;
    private Long poiId;
    /** 攻略评论时填，与景点/POI 评论互斥 */
    private Long strategyId;
    private String content;
    /** 1 正常 2 屏蔽 3 软删，用户端仅展示 1 */
    private Integer status;
    private String hiddenReason;
    private LocalDateTime deletedAt;
    private Long deletedByAdminId;
    private LocalDateTime createTime;
    
    // For VO / 列表
    private String nickname;
    private String avatar;
    private String scenicName;
    /** 关联地点地址（用户「我的评论」列表） */
    private String location;
    private String poiCategoryCode;
    private String poiCategoryName;

    /** 官方回复正文（用户端列表 / 管理端） */
    private String officialReply;
    private LocalDateTime officialReplyTime;
}
