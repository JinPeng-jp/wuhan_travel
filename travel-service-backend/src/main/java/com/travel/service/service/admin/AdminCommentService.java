package com.travel.service.service.admin;

import com.travel.service.entity.Comment;
import com.travel.service.vo.admin.PageResult;

public interface AdminCommentService {

    PageResult<Comment> page(int page, int size, Long scenicId, Long poiId, Long strategyId, Long userId, String keyword,
                             Integer status, String startTime, String endTime);

    Comment getById(long id);

    /** 校验评论归属，不通过则抛出 IllegalArgumentException */
    void assertCommentBelongsToScenic(long commentId, long scenicId);

    void assertCommentBelongsToPoi(long commentId, long poiId);

    void assertCommentBelongsToStrategy(long commentId, long strategyId);

    void upsertReply(long commentId, String content, long adminUserId, String clientIp);

    void deleteReply(long commentId, long adminUserId, String clientIp);

    void patchStatus(long commentId, int status, String hiddenReason, long adminUserId, String clientIp);

    void softDelete(long commentId, long adminUserId, String clientIp);

    PageResult<Comment> pageByUser(long userId, int page, int size);
}
