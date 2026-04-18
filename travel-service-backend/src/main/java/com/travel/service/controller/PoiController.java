package com.travel.service.controller;

import com.travel.service.entity.PoiCategory;
import com.travel.service.mapper.PoiCategoryMapper;
import com.travel.service.service.PoiService;
import com.travel.service.service.UserBanService;
import com.travel.service.service.UserBanService.WriteBlock;
import com.travel.service.vo.HomeHotRecommendItemVO;
import com.travel.service.vo.PoiCardVO;
import com.travel.service.vo.PoiDetailVO;
import com.travel.service.vo.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/poi")
@CrossOrigin(origins = "*")
public class PoiController {

    @Autowired
    private PoiService poiService;

    @Autowired
    private PoiCategoryMapper poiCategoryMapper;

    @Autowired
    private UserBanService userBanService;

    /** 小程序首页/地图：启用标签，顺序与后台 sort_order 一致 */
    @GetMapping("/categories")
    public Result<List<PoiCategory>> categories() {
        return Result.success(poiCategoryMapper.selectEnabledOrdered());
    }

    /** 小程序首页「热门推荐」：与管理端 home_hot_poi 一致 */
    @GetMapping("/home-hot")
    public Result<List<HomeHotRecommendItemVO>> homeHotRecommend() {
        return Result.success(poiService.listHomeHotRecommend());
    }

    @GetMapping("/list")
    public Result<List<PoiCardVO>> list(@RequestParam(value = "categoryCode", required = false) String categoryCode) {
        if (!StringUtils.hasText(categoryCode)) {
            return Result.error(400, "缺少 categoryCode");
        }
        String code = categoryCode.trim().toUpperCase();
        if (!code.matches("[A-Z][A-Z0-9_]{1,31}")) {
            return Result.error(400, "非法 categoryCode");
        }
        return Result.success(poiService.listByCategoryCode(code));
    }

    @GetMapping("/detail/{id}")
    public Result<PoiDetailVO> detail(@PathVariable Long id,
                                      @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        PoiDetailVO vo = poiService.getDetail(id, userId);
        if (vo == null) {
            return Result.error(404, "POI 不存在或已下架");
        }
        return Result.success(vo);
    }

    @PostMapping("/favorite")
    public Result<Boolean> favorite(@RequestBody PoiFavRequest req,
                                      @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "User not logged in");
        }
        WriteBlock ban = userBanService.checkWriteAllowed(userId);
        if (ban != null) {
            return Result.error(ban.code(), ban.message());
        }
        if (req.getPoiId() == null || poiService.getCardById(req.getPoiId()) == null) {
            return Result.error(404, "点位不存在或已下架");
        }
        boolean nowFavorited = poiService.toggleFavorite(userId, req.getPoiId());
        return Result.success(nowFavorited);
    }

    @PostMapping("/checkin")
    public Result<String> checkin(@RequestBody PoiCheckinRequest req,
                                   @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "User not logged in");
        }
        WriteBlock ban = userBanService.checkWriteAllowed(userId);
        if (ban != null) {
            return Result.error(ban.code(), ban.message());
        }
        if (req.getPoiId() == null || poiService.getCardById(req.getPoiId()) == null) {
            return Result.error(404, "点位不存在或已下架");
        }
        poiService.checkin(userId, req.getPoiId());
        return Result.success("打卡成功");
    }

    public static class PoiFavRequest {
        private Long poiId;
        public Long getPoiId() { return poiId; }
        public void setPoiId(Long poiId) { this.poiId = poiId; }
    }

    public static class PoiCheckinRequest {
        private Long poiId;
        public Long getPoiId() { return poiId; }
        public void setPoiId(Long poiId) { this.poiId = poiId; }
    }
}
