package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.entity.MapConfig;
import com.travel.service.service.admin.AdminMapConfigService;
import com.travel.service.vo.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/map-config")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminMapConfigController {

    @Autowired
    private AdminMapConfigService adminMapConfigService;

    @GetMapping
    public Result<MapConfig> get() {
        MapConfig c = adminMapConfigService.get();
        if (c == null) {
            return Result.error(404, "地图配置不存在");
        }
        return Result.success(c);
    }

    @PutMapping
    public Result<String> update(@RequestBody MapConfig body,
                                   @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            adminMapConfigService.update(body, adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }
}
