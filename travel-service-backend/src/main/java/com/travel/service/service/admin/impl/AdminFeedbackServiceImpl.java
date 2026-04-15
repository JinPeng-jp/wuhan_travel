package com.travel.service.service.admin.impl;

import com.travel.service.entity.Feedback;
import com.travel.service.entity.FeedbackMessage;
import com.travel.service.mapper.FeedbackMapper;
import com.travel.service.mapper.FeedbackMessageMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminFeedbackService;
import com.travel.service.vo.admin.PageResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Service
public class AdminFeedbackServiceImpl implements AdminFeedbackService {

    @Autowired
    private FeedbackMapper feedbackMapper;

    @Autowired
    private FeedbackMessageMapper feedbackMessageMapper;

    @Autowired
    private AdminAuditService adminAuditService;

    @Override
    public PageResult<Feedback> page(int page, int size, Integer status, String keyword,
                                     String startTime, String endTime) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        long total = feedbackMapper.countAdminPage(status, kw, startTime, endTime);
        List<Feedback> records = total == 0 ? Collections.emptyList()
                : feedbackMapper.selectAdminPage(status, kw, startTime, endTime, offset, s);
        PageResult<Feedback> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    @Override
    @Transactional
    public void patch(long id, Integer status, String handleRemark, String adminReply, long adminUserId, String clientIp) {
        boolean hasReply = adminReply != null && !adminReply.isBlank();
        boolean hasRemark = handleRemark != null;
        if (status == null && !hasReply && !hasRemark) {
            throw new IllegalArgumentException("请至少填写公开答复、内部备注或状态其中一项");
        }

        Feedback f = feedbackMapper.findById(id);
        if (f == null) {
            throw new IllegalArgumentException("反馈不存在");
        }
        if (f.getUserSatisfied() == null) {
            f.setUserSatisfied(0);
        }

        if (hasRemark) {
            String t = handleRemark.trim();
            f.setHandleRemark(t.isEmpty() ? null : t);
        }
        if (hasReply) {
            f.setAdminReply(adminReply.trim());
            f.setAdminRepliedAt(LocalDateTime.now());
            FeedbackMessage reply = new FeedbackMessage();
            reply.setFeedbackId(id);
            reply.setSender("ADMIN");
            reply.setKind("ADMIN_REPLY");
            reply.setBody(adminReply.trim());
            feedbackMessageMapper.insert(reply);
        }
        if (status != null) {
            if (status < 0 || status > 2) {
                throw new IllegalArgumentException("status 非法");
            }
            f.setStatus(status);
        } else if (hasReply) {
            f.setStatus(1);
        }

        f.setHandlerAdminId(adminUserId);
        f.setHandledAt(LocalDateTime.now());
        feedbackMapper.updateById(f);
        adminAuditService.log(adminUserId, "FEEDBACK_PATCH", "feedback", id, "{}", clientIp);
    }
}
