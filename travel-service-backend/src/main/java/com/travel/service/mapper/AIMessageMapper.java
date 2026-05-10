package com.travel.service.mapper;

import com.travel.service.entity.AIMessage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AIMessageMapper {
    int insert(AIMessage msg);

    List<AIMessage> selectByConversationId(@Param("conversationId") Long conversationId,
                                           @Param("offset") int offset,
                                           @Param("size") int size);

    int updateFeedback(AIMessage msg);
}