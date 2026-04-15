package com.travel.service.service.admin;

import com.travel.service.entity.Feedback;
import com.travel.service.vo.admin.PageResult;

public interface AdminFeedbackService {

    PageResult<Feedback> page(int page, int size, Integer status, String keyword,
                            String startTime, String endTime);

    /**
     * @param status     可选；与 adminReply、handleRemark 组合更新
     * @param handleRemark 内部备注，可选
     * @param adminReply   对用户的公开答复；非空时默认将工单置为「待用户确认」(status=1)，除非同时传入 status
     */
    void patch(long id, Integer status, String handleRemark, String adminReply, long adminUserId, String clientIp);
}
