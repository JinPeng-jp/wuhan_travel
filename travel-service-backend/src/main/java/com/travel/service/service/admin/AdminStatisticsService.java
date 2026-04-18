package com.travel.service.service.admin;

import com.travel.service.vo.ScenicStatRowVO;
import com.travel.service.vo.admin.PageResult;
import com.travel.service.vo.admin.ScenicHeatDashboardVO;
import com.travel.service.vo.admin.StatAppCommentRowVO;
import com.travel.service.vo.admin.StatFavLikeRowVO;
import com.travel.service.vo.admin.StatPageViewRowVO;
import com.travel.service.vo.admin.StatPoiCheckinRowVO;

import java.util.List;

public interface AdminStatisticsService {

    List<ScenicStatRowVO> scenicHeatOverview();

    ScenicHeatDashboardVO scenicHeatDashboard();

    PageResult<StatPageViewRowVO> pageViewLog(int page, int size);

    PageResult<StatFavLikeRowVO> favLikeLog(int page, int size);

    PageResult<StatPoiCheckinRowVO> poiCheckinLog(int page, int size);

    PageResult<StatAppCommentRowVO> appCommentLog(int page, int size);
}
