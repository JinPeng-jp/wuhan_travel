package com.travel.service.controller;

import com.travel.service.service.ScenicService;
import com.travel.service.service.UserBanService;
import com.travel.service.service.UserBanService.WriteBlock;
import com.travel.service.vo.Result;
import com.travel.service.vo.ScenicVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scenic")
@CrossOrigin(origins = "*")
public class ScenicController {

    @Autowired
    private ScenicService scenicService;

    @Autowired
    private UserBanService userBanService;

    @GetMapping("/hot")
    public Result<List<ScenicVO>> getHot(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        List<ScenicVO> list = scenicService.getHotList(userId);
        return Result.success(list);
    }

    @GetMapping("/detail/{id}")
    public Result<ScenicVO> detail(@PathVariable Long id, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        ScenicVO detail = scenicService.getDetail(id, userId);
        if (detail == null) {
            return Result.error(404, "Scenic spot not found");
        }
        return Result.success(detail);
    }

    @PostMapping("/favorite")
    public Result<Boolean> favorite(@RequestBody FavoriteRequest req, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "User not logged in");
        }
        WriteBlock ban = userBanService.checkWriteAllowed(userId);
        if (ban != null) {
            return Result.error(ban.code(), ban.message());
        }
        if (req.getScenicId() == null || scenicService.getDetail(req.getScenicId(), userId) == null) {
            return Result.error(404, "景点不存在或已下架");
        }
        try {
            boolean isFavorited = scenicService.toggleFavorite(userId, req.getScenicId());
            return Result.success(isFavorited);
        } catch (IllegalStateException e) {
            return Result.error(500, e.getMessage());
        }
    }

    @PostMapping("/checkin")
    public Result<String> checkin(@RequestBody CheckinRequest req, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "User not logged in");
        }
        WriteBlock ban = userBanService.checkWriteAllowed(userId);
        if (ban != null) {
            return Result.error(ban.code(), ban.message());
        }
        if (req.getScenicId() == null || scenicService.getDetail(req.getScenicId(), userId) == null) {
            return Result.error(404, "景点不存在或已下架");
        }
        boolean success = scenicService.checkin(userId, req.getScenicId());
        return Result.success(success ? "打卡成功" : "今天已打卡");
    }

    // Inner classes for request
    public static class FavoriteRequest {
        private Long scenicId;
        public Long getScenicId() { return scenicId; }
        public void setScenicId(Long scenicId) { this.scenicId = scenicId; }
    }

    public static class CheckinRequest {
        private Long scenicId;
        public Long getScenicId() { return scenicId; }
        public void setScenicId(Long scenicId) { this.scenicId = scenicId; }
    }
}
