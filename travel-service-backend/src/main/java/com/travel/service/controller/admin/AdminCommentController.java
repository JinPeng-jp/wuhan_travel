package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.entity.Comment;
import com.travel.service.service.admin.AdminCommentService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.PageResult;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/comment")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminCommentController {

    @Autowired
    private AdminCommentService adminCommentService;

    @GetMapping("/page")
    public Result<PageResult<Comment>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long scenicId,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime) {
        return Result.success(adminCommentService.page(page, size, scenicId, userId, keyword, status, startTime, endTime));
    }

    @GetMapping("/{id}")
    public Result<Comment> detail(@PathVariable Long id) {
        Comment c = adminCommentService.getById(id);
        if (c == null) {
            return Result.error(404, "评论不存在");
        }
        return Result.success(c);
    }

    @PostMapping("/{id}/reply")
    public Result<String> replyPost(@PathVariable Long id, @RequestBody ReplyBody body,
                                    @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                    HttpServletRequest request) {
        try {
            adminCommentService.upsertReply(id, body.getContent(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{id}/reply")
    public Result<String> replyPut(@PathVariable Long id, @RequestBody ReplyBody body,
                                   @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                   HttpServletRequest request) {
        try {
            adminCommentService.upsertReply(id, body.getContent(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}/reply")
    public Result<String> replyDelete(@PathVariable Long id,
                                      @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                      HttpServletRequest request) {
        adminCommentService.deleteReply(id, adminUserId, request.getRemoteAddr());
        return Result.success("ok");
    }

    @PatchMapping("/{id}/status")
    public Result<String> patchStatus(@PathVariable Long id, @RequestBody StatusBody body,
                                      @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                      HttpServletRequest request) {
        try {
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminCommentService.patchStatus(id, body.getStatus(), body.getHiddenReason(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result<String> softDelete(@PathVariable Long id,
                                     @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                     HttpServletRequest request) {
        try {
            adminCommentService.softDelete(id, adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    public static class ReplyBody {
        private String content;

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }

    public static class StatusBody {
        private Integer status;
        private String hiddenReason;

        public Integer getStatus() {
            return status;
        }

        public void setStatus(Integer status) {
            this.status = status;
        }

        public String getHiddenReason() {
            return hiddenReason;
        }

        public void setHiddenReason(String hiddenReason) {
            this.hiddenReason = hiddenReason;
        }
    }
}
