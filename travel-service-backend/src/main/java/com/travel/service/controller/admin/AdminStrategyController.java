package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.controller.admin.payload.CommentReplyBody;
import com.travel.service.controller.admin.payload.CommentStatusBody;
import com.travel.service.entity.Comment;
import com.travel.service.entity.Strategy;
import com.travel.service.service.admin.AdminCommentService;
import com.travel.service.service.admin.AdminStrategyService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.PageResult;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/strategy")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminStrategyController {

    @Autowired
    private AdminStrategyService adminStrategyService;

    @Autowired
    private AdminCommentService adminCommentService;

    @GetMapping("/page")
    public Result<PageResult<Strategy>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) Integer status) {
        return Result.success(adminStrategyService.page(page, size, keyword, tag, status));
    }

    @GetMapping("/{id}")
    public Result<Strategy> detail(@PathVariable Long id) {
        Strategy s = adminStrategyService.getById(id);
        if (s == null) {
            return Result.error(404, "攻略不存在");
        }
        return Result.success(s);
    }

    @PostMapping
    public Result<Strategy> create(@RequestBody Strategy body,
                                   @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminStrategyService.create(body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result<Strategy> update(@PathVariable Long id,
                                   @RequestBody Strategy body,
                                   @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminStrategyService.update(id, body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public Result<String> status(@PathVariable Long id,
                                 @RequestBody StrategyStatusBody body,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminStrategyService.updateStatus(id, body.getStatus(), adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id,
                                @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            adminStrategyService.delete(id, adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PostMapping(value = "/{id}/cover", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Result<Strategy> uploadCover(@PathVariable Long id,
                                        @RequestParam("file") MultipartFile file,
                                        @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminStrategyService.uploadCover(id, file, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    // --- 嵌套评论 ---

    @GetMapping("/{id}/comments/page")
    public Result<PageResult<Comment>> commentPage(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime) {
        if (adminStrategyService.getById(id) == null) {
            return Result.error(404, "攻略不存在");
        }
        return Result.success(adminCommentService.page(page, size, null, null, id, userId, keyword, status, startTime, endTime));
    }

    @GetMapping("/{id}/comments/{commentId}")
    public Result<Comment> commentDetail(@PathVariable Long id, @PathVariable Long commentId) {
        if (adminStrategyService.getById(id) == null) {
            return Result.error(404, "攻略不存在");
        }
        try {
            adminCommentService.assertCommentBelongsToStrategy(commentId, id);
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
        return Result.success(adminCommentService.getById(commentId));
    }

    @PostMapping("/{id}/comments/{commentId}/reply")
    public Result<String> commentReplyPost(@PathVariable Long id, @PathVariable Long commentId,
                                           @RequestBody CommentReplyBody body,
                                           @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                           HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToStrategy(commentId, id);
            adminCommentService.upsertReply(commentId, body.getContent(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{id}/comments/{commentId}/reply")
    public Result<String> commentReplyPut(@PathVariable Long id, @PathVariable Long commentId,
                                          @RequestBody CommentReplyBody body,
                                          @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                          HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToStrategy(commentId, id);
            adminCommentService.upsertReply(commentId, body.getContent(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}/comments/{commentId}/reply")
    public Result<String> commentReplyDelete(@PathVariable Long id, @PathVariable Long commentId,
                                             @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                             HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToStrategy(commentId, id);
            adminCommentService.deleteReply(commentId, adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{id}/comments/{commentId}/status")
    public Result<String> commentPatchStatus(@PathVariable Long id, @PathVariable Long commentId,
                                             @RequestBody CommentStatusBody body,
                                             @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                             HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToStrategy(commentId, id);
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminCommentService.patchStatus(commentId, body.getStatus(), body.getHiddenReason(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}/comments/{commentId}")
    public Result<String> commentSoftDelete(@PathVariable Long id, @PathVariable Long commentId,
                                            @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                            HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToStrategy(commentId, id);
            adminCommentService.softDelete(commentId, adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    public static class StrategyStatusBody {
        private Integer status;

        public Integer getStatus() {
            return status;
        }

        public void setStatus(Integer status) {
            this.status = status;
        }
    }
}
