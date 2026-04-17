package com.travel.service.controller.admin;

import com.travel.service.service.admin.AdminStatisticsService;
import com.travel.service.vo.Result;
import com.travel.service.vo.ScenicStatRowVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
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
}
