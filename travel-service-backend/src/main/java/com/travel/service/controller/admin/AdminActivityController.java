package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.entity.Activity;
import com.travel.service.service.admin.AdminActivityService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.PageResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/activity")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminActivityController {

    @Autowired
    private AdminActivityService adminActivityService;

    @GetMapping("/page")
    public Result<PageResult<Activity>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String eventDateFrom,
            @RequestParam(required = false) String eventDateTo) {
        return Result.success(adminActivityService.page(page, size, keyword, status, eventDateFrom, eventDateTo));
    }

    @GetMapping("/{id}")
    public Result<Activity> detail(@PathVariable Long id) {
        Activity a = adminActivityService.getById(id);
        if (a == null) {
            return Result.error(404, "活动不存在");
        }
        return Result.success(a);
    }

    @PostMapping
    public Result<Activity> create(@RequestBody Activity body,
                                   @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminActivityService.create(body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result<Activity> update(@PathVariable Long id,
                                   @RequestBody Activity body,
                                   @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminActivityService.update(id, body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public Result<String> status(@PathVariable Long id,
                                 @RequestBody ActivityStatusBody body,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminActivityService.updateStatus(id, body.getStatus(), adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    public static class ActivityStatusBody {
        private Integer status;

        public Integer getStatus() {
            return status;
        }

        public void setStatus(Integer status) {
            this.status = status;
        }
    }
}
