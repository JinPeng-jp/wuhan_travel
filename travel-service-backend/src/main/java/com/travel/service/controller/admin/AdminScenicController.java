package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.controller.admin.payload.CommentReplyBody;
import com.travel.service.controller.admin.payload.CommentStatusBody;
import com.travel.service.entity.Comment;
import com.travel.service.entity.ScenicSpot;
import com.travel.service.service.admin.AdminCommentService;
import com.travel.service.service.admin.AdminScenicService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.PageResult;
import com.travel.service.vo.admin.ScenicActionUserVO;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/scenic")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminScenicController {

    @Autowired
    private AdminScenicService adminScenicService;

    @Autowired
    private AdminCommentService adminCommentService;

    @GetMapping("/page")
    public Result<PageResult<ScenicSpot>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer isHot,
            @RequestParam(required = false) Integer status) {
        return Result.success(adminScenicService.page(page, size, keyword, isHot, status));
    }

    @GetMapping("/{id}")
    public Result<ScenicSpot> detail(@PathVariable Long id) {
        ScenicSpot s = adminScenicService.getById(id);
        if (s == null) {
            return Result.error(404, "景点不存在");
        }
        return Result.success(s);
    }

    /** 收藏该景点的用户（分页，openid 脱敏） */
    @GetMapping("/{id}/favorites/users")
    public Result<PageResult<ScenicActionUserVO>> favoriteUsers(@PathVariable Long id,
                                                                 @RequestParam(defaultValue = "1") int page,
                                                                 @RequestParam(defaultValue = "10") int size) {
        try {
            return Result.success(adminScenicService.pageFavoriteUsers(id, page, size));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }

    /** 在该景点的打卡记录（分页，同一用户可多条；openid 脱敏） */
    @GetMapping("/{id}/checkins/users")
    public Result<PageResult<ScenicActionUserVO>> checkinUsers(@PathVariable Long id,
                                                               @RequestParam(defaultValue = "1") int page,
                                                               @RequestParam(defaultValue = "10") int size) {
        try {
            return Result.success(adminScenicService.pageCheckinUsers(id, page, size));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }

    @PostMapping
    public Result<ScenicSpot> create(@RequestBody ScenicSpot body,
                                     @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminScenicService.create(body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result<ScenicSpot> update(@PathVariable Long id,
                                     @RequestBody ScenicSpot body,
                                     @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminScenicService.update(id, body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Result<ScenicSpot> uploadImage(@PathVariable Long id,
                                          @RequestParam("slot") int slot,
                                          @RequestParam("file") MultipartFile file,
                                          @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminScenicService.uploadScenicImage(id, slot, file, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public Result<String> status(@PathVariable Long id,
                                   @RequestBody StatusBody body,
                                   @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminScenicService.updateStatus(id, body.getStatus(), adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{id}/hot")
    public Result<String> hot(@PathVariable Long id,
                              @RequestBody HotBody body,
                              @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            if (body.getIsHot() == null) {
                return Result.error(400, "isHot 必填");
            }
            adminScenicService.updateHot(id, body.getIsHot(), adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            adminScenicService.delete(id, adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    // --- 景点下评论（嵌套资源） ---

    @GetMapping("/{scenicId}/comments/page")
    public Result<PageResult<Comment>> commentPage(
            @PathVariable Long scenicId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime) {
        if (adminScenicService.getById(scenicId) == null) {
            return Result.error(404, "景点不存在");
        }
        return Result.success(adminCommentService.page(page, size, scenicId, null, null, userId, keyword, status, startTime, endTime));
    }

    @GetMapping("/{scenicId}/comments/{commentId}")
    public Result<Comment> commentDetail(@PathVariable Long scenicId, @PathVariable Long commentId) {
        if (adminScenicService.getById(scenicId) == null) {
            return Result.error(404, "景点不存在");
        }
        try {
            adminCommentService.assertCommentBelongsToScenic(commentId, scenicId);
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
        return Result.success(adminCommentService.getById(commentId));
    }

    @PostMapping("/{scenicId}/comments/{commentId}/reply")
    public Result<String> commentReplyPost(@PathVariable Long scenicId, @PathVariable Long commentId,
                                           @RequestBody CommentReplyBody body,
                                           @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                           HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToScenic(commentId, scenicId);
            adminCommentService.upsertReply(commentId, body.getContent(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{scenicId}/comments/{commentId}/reply")
    public Result<String> commentReplyPut(@PathVariable Long scenicId, @PathVariable Long commentId,
                                          @RequestBody CommentReplyBody body,
                                          @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                          HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToScenic(commentId, scenicId);
            adminCommentService.upsertReply(commentId, body.getContent(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{scenicId}/comments/{commentId}/reply")
    public Result<String> commentReplyDelete(@PathVariable Long scenicId, @PathVariable Long commentId,
                                             @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                             HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToScenic(commentId, scenicId);
            adminCommentService.deleteReply(commentId, adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{scenicId}/comments/{commentId}/status")
    public Result<String> commentPatchStatus(@PathVariable Long scenicId, @PathVariable Long commentId,
                                             @RequestBody CommentStatusBody body,
                                             @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                             HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToScenic(commentId, scenicId);
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminCommentService.patchStatus(commentId, body.getStatus(), body.getHiddenReason(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{scenicId}/comments/{commentId}")
    public Result<String> commentSoftDelete(@PathVariable Long scenicId, @PathVariable Long commentId,
                                          @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                          HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToScenic(commentId, scenicId);
            adminCommentService.softDelete(commentId, adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    public static class StatusBody {
        private Integer status;

        public Integer getStatus() {
            return status;
        }

        public void setStatus(Integer status) {
            this.status = status;
        }
    }

    public static class HotBody {
        private Integer isHot;

        public Integer getIsHot() {
            return isHot;
        }

        public void setIsHot(Integer isHot) {
            this.isHot = isHot;
        }
    }
}
