package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.controller.admin.payload.CommentReplyBody;
import com.travel.service.controller.admin.payload.CommentStatusBody;
import com.travel.service.entity.Comment;
import com.travel.service.entity.PoiSpot;
import com.travel.service.mapper.PoiMapper;
import com.travel.service.service.admin.AdminCommentService;
import com.travel.service.service.admin.AdminPoiService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.PageResult;
import com.travel.service.vo.admin.ScenicActionUserVO;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/poi")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminPoiController {

    @Autowired
    private AdminPoiService adminPoiService;

    @Autowired
    private AdminCommentService adminCommentService;

    @Autowired
    private PoiMapper poiMapper;

    @GetMapping("/page")
    public Result<PageResult<PoiSpot>> page(
            @RequestParam(required = false) String tagCode,
            @RequestParam(required = false) String categoryCode,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) Integer isHot) {
        try {
            String tag = tagCode != null && !tagCode.isBlank() ? tagCode : categoryCode;
            return Result.success(adminPoiService.page(page, size, tag, keyword, status, isHot));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public Result<PoiSpot> detail(@PathVariable Long id) {
        PoiSpot p = adminPoiService.getById(id);
        if (p == null) {
            return Result.error(404, "POI 不存在");
        }
        return Result.success(p);
    }

    @PostMapping
    public Result<PoiSpot> create(@RequestBody PoiSpot body,
                                  @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminPoiService.create(body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result<PoiSpot> update(@PathVariable Long id,
                                  @RequestBody PoiSpot body,
                                  @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminPoiService.update(id, body, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public Result<String> status(@PathVariable Long id,
                                 @RequestBody PoiStatusBody body,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminPoiService.updateStatus(id, body.getStatus(), adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{id}/hot")
    public Result<String> hot(@PathVariable Long id,
                              @RequestBody PoiHotBody body,
                              @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            if (body.getIsHot() == null) {
                return Result.error(400, "isHot 必填");
            }
            adminPoiService.updateHot(id, body.getIsHot(), adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            adminPoiService.delete(id, adminUserId);
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Result<PoiSpot> uploadImage(@PathVariable Long id,
                                       @RequestParam("slot") int slot,
                                       @RequestParam("file") MultipartFile file,
                                       @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminPoiService.uploadImage(id, slot, file, adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @GetMapping("/{id}/favorites/users")
    public Result<PageResult<ScenicActionUserVO>> favoriteUsers(@PathVariable Long id,
                                                                @RequestParam(defaultValue = "1") int page,
                                                                @RequestParam(defaultValue = "10") int size) {
        try {
            return Result.success(adminPoiService.pageFavoriteUsers(id, page, size));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }

    @GetMapping("/{id}/checkins/users")
    public Result<PageResult<ScenicActionUserVO>> checkinUsers(@PathVariable Long id,
                                                               @RequestParam(defaultValue = "1") int page,
                                                               @RequestParam(defaultValue = "10") int size) {
        try {
            return Result.success(adminPoiService.pageCheckinUsers(id, page, size));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }

    // --- 嵌套评论 ---

    @GetMapping("/{poiId}/comments/page")
    public Result<PageResult<Comment>> commentPage(
            @PathVariable Long poiId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime) {
        if (poiMapper.countById(poiId) == 0) {
            return Result.error(404, "POI 不存在");
        }
        return Result.success(adminCommentService.page(page, size, null, poiId, null, userId, keyword, status, startTime, endTime));
    }

    @GetMapping("/{poiId}/comments/{commentId}")
    public Result<Comment> commentDetail(@PathVariable Long poiId, @PathVariable Long commentId) {
        if (poiMapper.countById(poiId) == 0) {
            return Result.error(404, "POI 不存在");
        }
        try {
            adminCommentService.assertCommentBelongsToPoi(commentId, poiId);
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
        return Result.success(adminCommentService.getById(commentId));
    }

    @PostMapping("/{poiId}/comments/{commentId}/reply")
    public Result<String> commentReplyPost(@PathVariable Long poiId, @PathVariable Long commentId,
                                           @RequestBody CommentReplyBody body,
                                           @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                           HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToPoi(commentId, poiId);
            adminCommentService.upsertReply(commentId, body.getContent(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{poiId}/comments/{commentId}/reply")
    public Result<String> commentReplyPut(@PathVariable Long poiId, @PathVariable Long commentId,
                                          @RequestBody CommentReplyBody body,
                                          @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                          HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToPoi(commentId, poiId);
            adminCommentService.upsertReply(commentId, body.getContent(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{poiId}/comments/{commentId}/reply")
    public Result<String> commentReplyDelete(@PathVariable Long poiId, @PathVariable Long commentId,
                                             @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                             HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToPoi(commentId, poiId);
            adminCommentService.deleteReply(commentId, adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PatchMapping("/{poiId}/comments/{commentId}/status")
    public Result<String> commentPatchStatus(@PathVariable Long poiId, @PathVariable Long commentId,
                                             @RequestBody CommentStatusBody body,
                                             @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                             HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToPoi(commentId, poiId);
            if (body.getStatus() == null) {
                return Result.error(400, "status 必填");
            }
            adminCommentService.patchStatus(commentId, body.getStatus(), body.getHiddenReason(), adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{poiId}/comments/{commentId}")
    public Result<String> commentSoftDelete(@PathVariable Long poiId, @PathVariable Long commentId,
                                            @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                            HttpServletRequest request) {
        try {
            adminCommentService.assertCommentBelongsToPoi(commentId, poiId);
            adminCommentService.softDelete(commentId, adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    public static class PoiStatusBody {
        private Integer status;

        public Integer getStatus() {
            return status;
        }

        public void setStatus(Integer status) {
            this.status = status;
        }
    }

    public static class PoiHotBody {
        private Integer isHot;

        public Integer getIsHot() {
            return isHot;
        }

        public void setIsHot(Integer isHot) {
            this.isHot = isHot;
        }
    }
}
