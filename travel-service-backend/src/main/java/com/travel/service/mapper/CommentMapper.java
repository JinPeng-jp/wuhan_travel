package com.travel.service.mapper;

import com.travel.service.entity.Comment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface CommentMapper {
    List<Comment> findByScenicId(@Param("scenicId") Long scenicId);
    
    int insert(Comment comment);
    
    List<Comment> findByUserId(@Param("userId") Long userId);
}
