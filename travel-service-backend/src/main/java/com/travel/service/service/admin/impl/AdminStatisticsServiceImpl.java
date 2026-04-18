package com.travel.service.service.admin.impl;

import com.travel.service.mapper.AdminStatsDetailMapper;
import com.travel.service.mapper.ScenicSpotMapper;
import com.travel.service.mapper.ScenicStatsMapper;
import com.travel.service.service.admin.AdminStatisticsService;
import com.travel.service.vo.ScenicStatRowVO;
import com.travel.service.vo.admin.PageResult;
import com.travel.service.vo.admin.ScenicHeatDashboardVO;
import com.travel.service.vo.admin.ScenicStatsSummaryVO;
import com.travel.service.vo.admin.ScenicTrendPointVO;
import com.travel.service.vo.admin.StatAppCommentRowVO;
import com.travel.service.vo.admin.StatFavLikeRowVO;
import com.travel.service.vo.admin.StatPageViewRowVO;
import com.travel.service.vo.admin.StatPoiCheckinRowVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminStatisticsServiceImpl implements AdminStatisticsService {

    private static final int MAX_PAGE_SIZE = 100;

    @Autowired
    private ScenicStatsMapper scenicStatsMapper;

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Autowired
    private AdminStatsDetailMapper adminStatsDetailMapper;

    @Override
    public List<ScenicStatRowVO> scenicHeatOverview() {
        return scenicSpotMapper.selectAdminStatRows();
    }

    @Override
    public ScenicHeatDashboardVO scenicHeatDashboard() {
        ScenicHeatDashboardVO vo = new ScenicHeatDashboardVO();
        ScenicStatsSummaryVO summary = scenicStatsMapper.selectScenicStatsSummary();
        vo.setSummary(summary != null ? summary : new ScenicStatsSummaryVO());
        vo.setTrendLast7Days(buildTrend());
        final int top = 5;
        vo.setRankWuhanPoiByViews(scenicStatsMapper.selectTopPlayWuhanViews(top));
        vo.setRankActivityByViews(scenicStatsMapper.selectTopActivityViews(top));
        vo.setRankStrategyByViews(scenicStatsMapper.selectTopStrategyViews(top));
        return vo;
    }

    private List<ScenicTrendPointVO> buildTrend() {
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(6);
        String startStr = start.atStartOfDay().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));

        Map<String, ScenicTrendPointVO> byDay = new LinkedHashMap<>();
        DateTimeFormatter dayFmt = DateTimeFormatter.ISO_LOCAL_DATE;
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            String key = d.format(dayFmt);
            ScenicTrendPointVO p = new ScenicTrendPointVO();
            p.setDay(key);
            p.setScenicViews(0L);
            p.setFavorites(0L);
            p.setCheckins(0L);
            p.setComments(0L);
            byDay.put(key, p);
        }

        for (ScenicTrendPointVO v : scenicStatsMapper.selectScenicTrendViews(startStr)) {
            ScenicTrendPointVO p = byDay.get(v.getDay());
            if (p != null && v.getScenicViews() != null) {
                p.setScenicViews(v.getScenicViews());
            }
        }
        for (ScenicTrendPointVO v : scenicStatsMapper.selectScenicTrendFavorites(startStr)) {
            ScenicTrendPointVO p = byDay.get(v.getDay());
            if (p != null && v.getFavorites() != null) {
                p.setFavorites(v.getFavorites());
            }
        }
        for (ScenicTrendPointVO v : scenicStatsMapper.selectScenicTrendCheckins(startStr)) {
            ScenicTrendPointVO p = byDay.get(v.getDay());
            if (p != null && v.getCheckins() != null) {
                p.setCheckins(v.getCheckins());
            }
        }
        for (ScenicTrendPointVO v : scenicStatsMapper.selectScenicTrendComments(startStr)) {
            ScenicTrendPointVO p = byDay.get(v.getDay());
            if (p != null && v.getComments() != null) {
                p.setComments(v.getComments());
            }
        }

        return new ArrayList<>(byDay.values());
    }

    private static int normPage(int page) {
        return page < 1 ? 1 : page;
    }

    private static int normSize(int size) {
        if (size < 1) {
            return 20;
        }
        return Math.min(size, MAX_PAGE_SIZE);
    }

    @Override
    public PageResult<StatPageViewRowVO> pageViewLog(int page, int size) {
        int p = normPage(page);
        int s = normSize(size);
        int offset = (p - 1) * s;
        long total = adminStatsDetailMapper.countPageViews();
        List<StatPageViewRowVO> records = adminStatsDetailMapper.selectPageViews(offset, s);
        PageResult<StatPageViewRowVO> pr = new PageResult<>();
        pr.setTotal(total);
        pr.setRecords(records);
        return pr;
    }

    @Override
    public PageResult<StatFavLikeRowVO> favLikeLog(int page, int size) {
        int p = normPage(page);
        int s = normSize(size);
        int offset = (p - 1) * s;
        long total = adminStatsDetailMapper.countFavLikes();
        List<StatFavLikeRowVO> records = adminStatsDetailMapper.selectFavLikes(offset, s);
        PageResult<StatFavLikeRowVO> pr = new PageResult<>();
        pr.setTotal(total);
        pr.setRecords(records);
        return pr;
    }

    @Override
    public PageResult<StatPoiCheckinRowVO> poiCheckinLog(int page, int size) {
        int p = normPage(page);
        int s = normSize(size);
        int offset = (p - 1) * s;
        long total = adminStatsDetailMapper.countPoiCheckins();
        List<StatPoiCheckinRowVO> records = adminStatsDetailMapper.selectPoiCheckins(offset, s);
        PageResult<StatPoiCheckinRowVO> pr = new PageResult<>();
        pr.setTotal(total);
        pr.setRecords(records);
        return pr;
    }

    @Override
    public PageResult<StatAppCommentRowVO> appCommentLog(int page, int size) {
        int p = normPage(page);
        int s = normSize(size);
        int offset = (p - 1) * s;
        long total = adminStatsDetailMapper.countAppComments();
        List<StatAppCommentRowVO> records = adminStatsDetailMapper.selectAppComments(offset, s);
        PageResult<StatAppCommentRowVO> pr = new PageResult<>();
        pr.setTotal(total);
        pr.setRecords(records);
        return pr;
    }
}
