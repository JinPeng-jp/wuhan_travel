package com.travel.service.vo.user;

import com.travel.service.entity.Feedback;
import com.travel.service.entity.FeedbackMessage;
import lombok.Data;

import java.util.List;

@Data
public class UserFeedbackDetailVo {
    private Feedback feedback;
    /** 按时间顺序：投诉、官方回复、不满意跟进、再次官方回复… */
    private List<FeedbackMessage> messages;
}
