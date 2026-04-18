package com.travel.service.mapper;

import com.travel.service.vo.admin.ContentViewRankVO;
import com.travel.service.vo.admin.ScenicStatsSummaryVO;
import com.travel.service.vo.admin.ScenicTrendPointVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ScenicStatsMapper {

    ScenicStatsSummaryVO selectScenicStatsSummary();

    List<ScenicTrendPointVO> selectScenicTrendViews(@Param("startDate") String startDate);

    List<ScenicTrendPointVO> selectScenicTrendFavorites(@Param("startDate") String startDate);

    List<ScenicTrendPointVO> selectScenicTrendCheckins(@Param("startDate") String startDate);

    List<ScenicTrendPointVO> selectScenicTrendComments(@Param("startDate") String startDate);

    /** 玩转武汉：POI + 特色景点(SCENIC) 详情页浏览合并排行 */
    List<ContentViewRankVO> selectTopPlayWuhanViews(@Param("limit") int limit);

    List<ContentViewRankVO> selectTopActivityViews(@Param("limit") int limit);

    List<ContentViewRankVO> selectTopStrategyViews(@Param("limit") int limit);
}
