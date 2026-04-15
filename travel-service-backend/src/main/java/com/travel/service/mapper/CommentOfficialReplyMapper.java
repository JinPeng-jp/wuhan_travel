package com.travel.service.mapper;

import com.travel.service.entity.CommentOfficialReply;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface CommentOfficialReplyMapper {

    CommentOfficialReply findByCommentId(@Param("commentId") Long commentId);

    int insert(CommentOfficialReply row);

    int deleteByCommentId(@Param("commentId") Long commentId);

    int updateByCommentId(CommentOfficialReply row);
}
