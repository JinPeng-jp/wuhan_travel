package com.travel.service.vo.admin;

import lombok.Data;

import java.util.List;

@Data
public class ScenicHeatDashboardVO {
    private ScenicStatsSummaryVO summary;
    private List<ScenicTrendPointVO> trendLast7Days;
    /** 玩转武汉：POI + 特色景点(SCENIC) 详情页浏览合并 Top5 */
    private List<ContentViewRankVO> rankWuhanPoiByViews;
    /** 活动日历：按详情页浏览量 Top5 */
    private List<ContentViewRankVO> rankActivityByViews;
    /** 精选攻略：按详情页浏览量 Top5 */
    private List<ContentViewRankVO> rankStrategyByViews;
}
