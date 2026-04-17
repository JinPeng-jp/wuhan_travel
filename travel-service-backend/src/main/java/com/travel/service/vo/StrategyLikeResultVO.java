package com.travel.service.vo;

import lombok.Data;

@Data
public class StrategyLikeResultVO {
    /** 本次请求后用户是否已点赞该攻略 */
    private boolean liked;
    private int likeCount;
}
