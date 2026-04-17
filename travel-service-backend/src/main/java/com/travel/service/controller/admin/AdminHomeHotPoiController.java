package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.entity.HomeHotPoi;
import com.travel.service.service.admin.AdminHomeHotPoiService;
import com.travel.service.vo.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/home-hot-poi")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminHomeHotPoiController {

    @Autowired
    private AdminHomeHotPoiService adminHomeHotPoiService;

    @GetMapping("/list")
    public Result<List<HomeHotPoi>> list() {
        return Result.success(adminHomeHotPoiService.list());
    }

    @PostMapping
    public Result<HomeHotPoi> create(@RequestBody HomeHotPoi body,
                                     @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminHomeHotPoiService.create(body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result<HomeHotPoi> update(@PathVariable Long id,
                                       @RequestBody HomeHotPoi body,
                                       @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminHomeHotPoiService.update(id, body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public Result<String> status(@PathVariable Long id,
                                 @RequestBody HotStatusBody body,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminHomeHotPoiService.updateStatus(id, body.getStatus(), adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            adminHomeHotPoiService.delete(id, adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/reorder")
    public Result<String> reorder(@RequestBody ReorderBody body,
                                  @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            adminHomeHotPoiService.reorder(body.getOrderedIds(), adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    public static class HotStatusBody {
        private Integer status;

        public Integer getStatus() {
            return status;
        }

        public void setStatus(Integer status) {
            this.status = status;
        }
    }

    public static class ReorderBody {
        private List<Long> orderedIds;

        public List<Long> getOrderedIds() {
            return orderedIds;
        }

        public void setOrderedIds(List<Long> orderedIds) {
            this.orderedIds = orderedIds;
        }
    }
}
