package com.travel.service.service;

import com.travel.service.vo.StrategyDetailVO;
import com.travel.service.vo.StrategyLikeResultVO;
import com.travel.service.vo.StrategyListItemVO;
import com.travel.service.vo.StrategyListPageVO;

public interface StrategyService {

    StrategyListPageVO listPublished(String tag, int page, int size);

    StrategyDetailVO getDetail(long id, Long userId);

    StrategyLikeResultVO like(long strategyId, long userId);
}
