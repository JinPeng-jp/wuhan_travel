package com.travel.service.service.admin.impl;

import com.travel.service.entity.Feedback;
import com.travel.service.mapper.FeedbackMapper;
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
    public void patch(long id, int status, String handleRemark, long adminUserId, String clientIp) {
        if (status < 0 || status > 2) {
            throw new IllegalArgumentException("status 非法");
        }
        Feedback f = feedbackMapper.findById(id);
        if (f == null) {
            throw new IllegalArgumentException("反馈不存在");
        }
        f.setStatus(status);
        f.setHandleRemark(handleRemark);
        f.setHandlerAdminId(adminUserId);
        f.setHandledAt(LocalDateTime.now());
        feedbackMapper.updateById(f);
        adminAuditService.log(adminUserId, "FEEDBACK_PATCH", "feedback", id, "{}", clientIp);
    }
}
