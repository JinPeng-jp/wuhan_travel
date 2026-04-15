package com.travel.service.service.admin;

import com.travel.service.entity.Feedback;
import com.travel.service.vo.admin.PageResult;

public interface AdminFeedbackService {

    PageResult<Feedback> page(int page, int size, Integer status, String keyword,
                            String startTime, String endTime);

    void patch(long id, int status, String handleRemark, long adminUserId, String clientIp);
}
