package com.travel.service.mapper;

import com.travel.service.entity.AIConversation;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AIConversationMapper {
    int insert(AIConversation conv);

    AIConversation findById(@Param("id") Long id);

    List<AIConversation> selectByUserId(@Param("userId") Long userId,
                                        @Param("offset") int offset,
                                        @Param("size") int size);

    long countByUserId(@Param("userId") Long userId);

    int update(AIConversation conv);
}