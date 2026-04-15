package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.entity.Checkin;
import com.travel.service.entity.Comment;
import com.travel.service.entity.Favorite;
import com.travel.service.entity.Feedback;
import com.travel.service.service.admin.AdminUserService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.AdminUserDetailVO;
import com.travel.service.vo.admin.AdminUserRowVO;
import com.travel.service.vo.admin.PageResult;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/admin/user")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminUserController {

    @Autowired
    private AdminUserService adminUserService;

    @GetMapping("/page")
    public Result<PageResult<AdminUserRowVO>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String openid,
            @RequestParam(required = false) String createTimeFrom,
            @RequestParam(required = false) String createTimeTo) {
        return Result.success(adminUserService.page(page, size, keyword, openid, createTimeFrom, createTimeTo));
    }

    @GetMapping("/{id}")
    public Result<AdminUserDetailVO> detail(@PathVariable Long id) {
        try {
            return Result.success(adminUserService.detail(id));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public Result<String> patchStatus(@PathVariable Long id, @RequestBody UserStatusBody body,
                                      @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                      HttpServletRequest request) {
        try {
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminUserService.updateStatus(id, body.getStatus(), body.getBanReason(), body.getBanUntil(),
                    adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @GetMapping("/{id}/comments")
    public Result<PageResult<Comment>> userComments(@PathVariable Long id,
                                                    @RequestParam(defaultValue = "1") int page,
                                                    @RequestParam(defaultValue = "10") int size) {
        try {
            return Result.success(adminUserService.userComments(id, page, size));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }

    @GetMapping("/{id}/favorites")
    public Result<PageResult<Favorite>> userFavorites(@PathVariable Long id,
                                                      @RequestParam(defaultValue = "1") int page,
                                                      @RequestParam(defaultValue = "10") int size) {
        try {
            return Result.success(adminUserService.userFavorites(id, page, size));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }

    @GetMapping("/{id}/checkins")
    public Result<PageResult<Checkin>> userCheckins(@PathVariable Long id,
                                                    @RequestParam(defaultValue = "1") int page,
                                                    @RequestParam(defaultValue = "10") int size) {
        try {
            return Result.success(adminUserService.userCheckins(id, page, size));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }

    @GetMapping("/{id}/feedbacks")
    public Result<PageResult<Feedback>> userFeedbacks(@PathVariable Long id,
                                                      @RequestParam(defaultValue = "1") int page,
                                                      @RequestParam(defaultValue = "10") int size) {
        try {
            return Result.success(adminUserService.userFeedbacks(id, page, size));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }

    public static class UserStatusBody {
        private Integer status;
        private String banReason;
        private LocalDateTime banUntil;

        public Integer getStatus() {
            return status;
        }

        public void setStatus(Integer status) {
            this.status = status;
        }

        public String getBanReason() {
            return banReason;
        }

        public void setBanReason(String banReason) {
            this.banReason = banReason;
        }

        public LocalDateTime getBanUntil() {
            return banUntil;
        }

        public void setBanUntil(LocalDateTime banUntil) {
            this.banUntil = banUntil;
        }
    }
}
