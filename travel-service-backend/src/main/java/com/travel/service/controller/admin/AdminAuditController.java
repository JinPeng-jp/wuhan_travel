package com.travel.service.controller.admin;

import com.travel.service.entity.AdminAuditLog;
import com.travel.service.service.admin.AdminAuditQueryService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.PageResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/audit")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminAuditController {

    @Autowired
    private AdminAuditQueryService adminAuditQueryService;

    @GetMapping("/page")
    public Result<PageResult<AdminAuditLog>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Long adminUserId,
            @RequestParam(required = false) String resourceType,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime) {
        return Result.success(adminAuditQueryService.page(page, size, adminUserId, resourceType, action, startTime, endTime));
    }
}
