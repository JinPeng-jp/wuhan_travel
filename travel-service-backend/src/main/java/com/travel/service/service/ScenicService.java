package com.travel.service.service;

import com.travel.service.entity.ScenicSpot;
import com.travel.service.vo.ScenicVO;
import java.util.List;

public interface ScenicService {
    List<ScenicVO> getHotList(Long userId);
    ScenicVO getDetail(Long id, Long userId);
    boolean toggleFavorite(Long userId, Long scenicId);
    boolean checkin(Long userId, Long scenicId);
}
