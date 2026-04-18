package com.travel.service.controller.admin;

import com.travel.service.service.admin.AdminStatisticsService;
import com.travel.service.vo.Result;
import com.travel.service.vo.ScenicStatRowVO;
import com.travel.service.vo.admin.PageResult;
import com.travel.service.vo.admin.ScenicHeatDashboardVO;
import com.travel.service.vo.admin.StatAppCommentRowVO;
import com.travel.service.vo.admin.StatFavLikeRowVO;
import com.travel.service.vo.admin.StatPageViewRowVO;
import com.travel.service.vo.admin.StatPoiCheckinRowVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/stats")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminStatisticsController {

    @Autowired
    private AdminStatisticsService adminStatisticsService;

    @GetMapping("/scenic-heat")
    public Result<List<ScenicStatRowVO>> scenicHeat() {
        return Result.success(adminStatisticsService.scenicHeatOverview());
    }

    /** 概览汇总 + 近 7 日趋势 + 按景点排行（一次请求） */
    @GetMapping("/scenic-heat/dashboard")
    public Result<ScenicHeatDashboardVO> scenicHeatDashboard() {
        return Result.success(adminStatisticsService.scenicHeatDashboard());
    }

    @GetMapping("/mini/detail/page-views")
    public Result<PageResult<StatPageViewRowVO>> pageViewDetail(
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return Result.success(adminStatisticsService.pageViewLog(page, size));
    }

    @GetMapping("/mini/detail/fav-likes")
    public Result<PageResult<StatFavLikeRowVO>> favLikeDetail(
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return Result.success(adminStatisticsService.favLikeLog(page, size));
    }

    @GetMapping("/mini/detail/poi-checkins")
    public Result<PageResult<StatPoiCheckinRowVO>> poiCheckinDetail(
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return Result.success(adminStatisticsService.poiCheckinLog(page, size));
    }

    @GetMapping("/mini/detail/app-comments")
    public Result<PageResult<StatAppCommentRowVO>> appCommentDetail(
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return Result.success(adminStatisticsService.appCommentLog(page, size));
    }
}
