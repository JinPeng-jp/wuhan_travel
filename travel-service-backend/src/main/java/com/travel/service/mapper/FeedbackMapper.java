package com.travel.service.mapper;

import com.travel.service.entity.Feedback;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface FeedbackMapper {
    int insert(Feedback feedback);
}
