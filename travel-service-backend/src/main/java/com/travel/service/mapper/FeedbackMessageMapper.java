package com.travel.service.mapper;

import com.travel.service.entity.FeedbackMessage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface FeedbackMessageMapper {

    int insert(FeedbackMessage row);

    List<FeedbackMessage> listByFeedbackId(@Param("feedbackId") long feedbackId);
}
