package com.travel.service.controller;

import com.travel.service.service.StrategyService;
import com.travel.service.service.UserBanService;
import com.travel.service.vo.Result;
import com.travel.service.vo.StrategyDetailVO;
import com.travel.service.vo.StrategyLikeResultVO;
import com.travel.service.vo.StrategyListPageVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/strategy")
@CrossOrigin(origins = "*")
public class StrategyController {

    @Autowired
    private StrategyService strategyService;

    @Autowired
    private UserBanService userBanService;

    @GetMapping("/list")
    public Result<StrategyListPageVO> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String tag) {
        return Result.success(strategyService.listPublished(tag, page, size));
    }

    @GetMapping("/detail/{id}")
    public Result<StrategyDetailVO> detail(
            @PathVariable("id") long id,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        StrategyDetailVO vo = strategyService.getDetail(id, userId);
        if (vo == null) {
            return Result.error(404, "攻略不存在或已下架");
        }
        return Result.success(vo);
    }

    @PostMapping("/like/{id}")
    public Result<StrategyLikeResultVO> like(
            @PathVariable("id") long id,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null || userId <= 0) {
            return Result.error(401, "请先登录后再点赞");
        }
        UserBanService.WriteBlock ban = userBanService.checkWriteAllowed(userId);
        if (ban != null) {
            return Result.error(ban.code(), ban.message());
        }
        StrategyLikeResultVO r = strategyService.like(id, userId);
        if (r == null) {
            return Result.error(404, "攻略不存在或已下架");
        }
        return Result.success(r);
    }
}
