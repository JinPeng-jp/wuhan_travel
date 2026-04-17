package com.travel.service.vo;

import lombok.Data;

import java.util.List;

@Data
public class StrategyListPageVO {
    private List<StrategyListItemVO> list;
    private long total;
}
