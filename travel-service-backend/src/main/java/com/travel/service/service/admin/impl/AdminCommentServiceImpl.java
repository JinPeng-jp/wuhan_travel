package com.travel.service.service.admin.impl;

import com.travel.service.entity.Comment;
import com.travel.service.entity.CommentOfficialReply;
import com.travel.service.mapper.CommentMapper;
import com.travel.service.mapper.CommentOfficialReplyMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminCommentService;
import com.travel.service.vo.admin.PageResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Service
public class AdminCommentServiceImpl implements AdminCommentService {

    public static final int STATUS_NORMAL = 1;
    public static final int STATUS_HIDDEN = 2;
    public static final int STATUS_DELETED = 3;

    @Autowired
    private CommentMapper commentMapper;

    @Autowired
    private CommentOfficialReplyMapper commentOfficialReplyMapper;

    @Autowired
    private AdminAuditService adminAuditService;

    @Override
    public PageResult<Comment> page(int page, int size, Long scenicId, Long poiId, Long strategyId, Long userId, String keyword,
                                    Integer status, String startTime, String endTime) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        long total = commentMapper.countAdminPage(scenicId, poiId, strategyId, userId, kw, status, startTime, endTime);
        List<Comment> records = total == 0 ? Collections.emptyList()
                : commentMapper.selectAdminPage(scenicId, poiId, strategyId, userId, kw, status, startTime, endTime, offset, s);
        PageResult<Comment> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    @Override
    public Comment getById(long id) {
        return commentMapper.findByIdForAdmin(id);
    }

    @Override
    public void assertCommentBelongsToScenic(long commentId, long scenicId) {
        Comment c = commentMapper.findByIdForAdmin(commentId);
        if (c == null) {
            throw new IllegalArgumentException("评论不存在");
        }
        if (c.getScenicId() == null || !c.getScenicId().equals(scenicId)) {
            throw new IllegalArgumentException("评论不属于该景点");
        }
    }

    @Override
    public void assertCommentBelongsToPoi(long commentId, long poiId) {
        Comment c = commentMapper.findByIdForAdmin(commentId);
        if (c == null) {
            throw new IllegalArgumentException("评论不存在");
        }
        if (c.getPoiId() == null || !c.getPoiId().equals(poiId)) {
            throw new IllegalArgumentException("评论不属于该 POI");
        }
    }

    @Override
    public void assertCommentBelongsToStrategy(long commentId, long strategyId) {
        Comment c = commentMapper.findByIdForAdmin(commentId);
        if (c == null) {
            throw new IllegalArgumentException("评论不存在");
        }
        if (c.getStrategyId() == null || !c.getStrategyId().equals(strategyId)) {
            throw new IllegalArgumentException("评论不属于该攻略");
        }
    }

    @Override
    @Transactional
    public void upsertReply(long commentId, String content, long adminUserId, String clientIp) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("回复内容不能为空");
        }
        Comment c = commentMapper.findByIdForAdmin(commentId);
        if (c == null) {
            throw new IllegalArgumentException("评论不存在");
        }
        if (c.getStatus() != null && c.getStatus() == STATUS_DELETED) {
            throw new IllegalArgumentException("已删除的评论不可回复");
        }
        if (c.getStatus() != null && c.getStatus() == STATUS_HIDDEN) {
            throw new IllegalArgumentException("已屏蔽的评论不可回复");
        }
        CommentOfficialReply existing = commentOfficialReplyMapper.findByCommentId(commentId);
        if (existing == null) {
            CommentOfficialReply row = new CommentOfficialReply();
            row.setCommentId(commentId);
            row.setAdminUserId(adminUserId);
            row.setContent(content.trim());
            commentOfficialReplyMapper.insert(row);
            adminAuditService.log(adminUserId, "COMMENT_REPLY_CREATE", "comment", commentId, "{}", clientIp);
        } else {
            CommentOfficialReply row = new CommentOfficialReply();
            row.setCommentId(commentId);
            row.setAdminUserId(adminUserId);
            row.setContent(content.trim());
            commentOfficialReplyMapper.updateByCommentId(row);
            adminAuditService.log(adminUserId, "COMMENT_REPLY_UPDATE", "comment", commentId, "{}", clientIp);
        }
    }

    @Override
    @Transactional
    public void deleteReply(long commentId, long adminUserId, String clientIp) {
        commentOfficialReplyMapper.deleteByCommentId(commentId);
        adminAuditService.log(adminUserId, "COMMENT_REPLY_DELETE", "comment", commentId, "{}", clientIp);
    }

    @Override
    @Transactional
    public void patchStatus(long commentId, int status, String hiddenReason, long adminUserId, String clientIp) {
        if (status != STATUS_NORMAL && status != STATUS_HIDDEN && status != STATUS_DELETED) {
            throw new IllegalArgumentException("非法 status");
        }
        Comment c = commentMapper.findByIdForAdmin(commentId);
        if (c == null) {
            throw new IllegalArgumentException("评论不存在");
        }
        c.setStatus(status);
        c.setHiddenReason(status == STATUS_HIDDEN ? hiddenReason : null);
        c.setDeletedAt(null);
        c.setDeletedByAdminId(null);
        if (status == STATUS_DELETED) {
            // 不删除 comment_official_reply：小程序端仅按 comment.status 过滤；恢复为正常时回复仍在库中可展示
            c.setDeletedAt(LocalDateTime.now());
            c.setDeletedByAdminId(adminUserId);
        }
        commentMapper.updateAdmin(c);
        adminAuditService.log(adminUserId, "COMMENT_STATUS", "comment", commentId,
                "{\"status\":" + status + "}", clientIp);
    }

    @Override
    @Transactional
    public void softDelete(long commentId, long adminUserId, String clientIp) {
        Comment c = commentMapper.findByIdForAdmin(commentId);
        if (c == null) {
            throw new IllegalArgumentException("评论不存在");
        }
        // 保留官方回复记录，与 patchStatus(DELETED) 一致，便于恢复为正常后小程序端仍能看到回复
        c.setStatus(STATUS_DELETED);
        c.setDeletedAt(LocalDateTime.now());
        c.setDeletedByAdminId(adminUserId);
        commentMapper.updateAdmin(c);
        adminAuditService.log(adminUserId, "COMMENT_SOFT_DELETE", "comment", commentId, "{}", clientIp);
    }

    @Override
    public PageResult<Comment> pageByUser(long userId, int page, int size) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        long total = commentMapper.countByUserIdForAdmin(userId);
        List<Comment> records = total == 0 ? Collections.emptyList()
                : commentMapper.selectByUserIdForAdmin(userId, offset, s);
        PageResult<Comment> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }
}
