package com.travel.service.vo;

import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class StrategyDetailVO extends StrategyListItemVO {
    /** 正文：换行分段，小程序端按段落渲染 */
    private String content;
    /** 当前登录用户是否已点赞（未登录为 false） */
    private Boolean liked;
}
