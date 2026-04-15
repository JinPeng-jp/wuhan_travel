package com.travel.service.service.admin;

import com.travel.service.entity.Comment;
import com.travel.service.vo.admin.PageResult;

public interface AdminCommentService {

    PageResult<Comment> page(int page, int size, Long scenicId, Long userId, String keyword,
                             Integer status, String startTime, String endTime);

    Comment getById(long id);

    void upsertReply(long commentId, String content, long adminUserId, String clientIp);

    void deleteReply(long commentId, long adminUserId, String clientIp);

    void patchStatus(long commentId, int status, String hiddenReason, long adminUserId, String clientIp);

    void softDelete(long commentId, long adminUserId, String clientIp);

    PageResult<Comment> pageByUser(long userId, int page, int size);
}
