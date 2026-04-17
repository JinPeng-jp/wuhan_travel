package com.travel.service.controller;

import com.travel.service.service.ActivityService;
import com.travel.service.vo.ActivityListItemVO;
import com.travel.service.vo.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;

@RestController
@RequestMapping("/api/activity")
@CrossOrigin(origins = "*")
public class ActivityController {

    @Autowired
    private ActivityService activityService;

    /**
     * 首页「活动日历」条：自今日起即将举办的活动。
     */
    @GetMapping("/upcoming")
    public Result<List<ActivityListItemVO>> upcoming(@RequestParam(name = "limit", defaultValue = "8") int limit) {
        return Result.success(activityService.listUpcoming(limit));
    }

    /**
     * 活动日历页：按自然日区间查询（含首尾），最长约半年。
     */
    @GetMapping("/calendar")
    public Result<List<ActivityListItemVO>> calendar(
            @RequestParam("from") String fromStr,
            @RequestParam("to") String toStr) {
        try {
            LocalDate from = LocalDate.parse(fromStr);
            LocalDate to = LocalDate.parse(toStr);
            return Result.success(activityService.listBetweenWithBody(from, to));
        } catch (DateTimeParseException ex) {
            return Result.error(400, "from/to 需为 yyyy-MM-dd");
        }
    }

    @GetMapping("/detail/{id}")
    public Result<ActivityListItemVO> detail(@PathVariable("id") Long id) {
        ActivityListItemVO vo = activityService.getDetail(id);
        if (vo == null) {
            return Result.error(404, "活动不存在或已下架");
        }
        return Result.success(vo);
    }
}
