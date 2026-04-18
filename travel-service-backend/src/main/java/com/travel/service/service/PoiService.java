package com.travel.service.service;

import com.travel.service.vo.HomeHotRecommendItemVO;
import com.travel.service.vo.PoiCardVO;
import com.travel.service.vo.PoiDetailVO;

import java.util.List;

public interface PoiService {

    List<PoiCardVO> listByCategoryCode(String code);

    /** 首页热门推荐横滑（home_hot_poi 启用槽位） */
    List<HomeHotRecommendItemVO> listHomeHotRecommend();

    PoiCardVO getCardById(Long id);

    PoiDetailVO getDetail(Long id, Long userId);

    boolean toggleFavorite(Long userId, Long poiId);

    boolean checkin(Long userId, Long poiId);
}
