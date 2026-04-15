package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.entity.Feedback;
import com.travel.service.service.admin.AdminFeedbackService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.PageResult;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/feedback")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminFeedbackController {

    @Autowired
    private AdminFeedbackService adminFeedbackService;

    @GetMapping("/page")
    public Result<PageResult<Feedback>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime) {
        return Result.success(adminFeedbackService.page(page, size, status, keyword, startTime, endTime));
    }

    @PatchMapping("/{id}")
    public Result<String> patch(@PathVariable Long id, @RequestBody PatchBody body,
                                @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                HttpServletRequest request) {
        try {
            adminFeedbackService.patch(id, body.getStatus(), body.getHandleRemark(), body.getAdminReply(),
                    adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    public static class PatchBody {
        private Integer status;
        private String handleRemark;
        private String adminReply;

        public Integer getStatus() {
            return status;
        }

        public void setStatus(Integer status) {
            this.status = status;
        }

        public String getHandleRemark() {
            return handleRemark;
        }

        public void setHandleRemark(String handleRemark) {
            this.handleRemark = handleRemark;
        }

        public String getAdminReply() {
            return adminReply;
        }

        public void setAdminReply(String adminReply) {
            this.adminReply = adminReply;
        }
    }
}
