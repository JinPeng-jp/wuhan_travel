package com.travel.service.service;

import com.travel.service.vo.ActivityListItemVO;

import java.time.LocalDate;
import java.util.List;

public interface ActivityService {

    List<ActivityListItemVO> listUpcoming(int limit);

    List<ActivityListItemVO> listBetween(LocalDate from, LocalDate to);

    ActivityListItemVO getDetail(Long id);

    /** 日历区间列表（含详情正文，便于单页展示） */
    List<ActivityListItemVO> listBetweenWithBody(LocalDate from, LocalDate to);
}
