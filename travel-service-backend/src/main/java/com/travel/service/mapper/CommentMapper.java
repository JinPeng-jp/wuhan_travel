package com.travel.service.mapper;

import com.travel.service.entity.Comment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CommentMapper {
    List<Comment> findByScenicId(@Param("scenicId") Long scenicId);

    List<Comment> findByPoiId(@Param("poiId") Long poiId);
    
    int insert(Comment comment);
    
    List<Comment> findByUserId(@Param("userId") Long userId);

    int countByScenicId(@Param("scenicId") Long scenicId);

    int countByUserId(@Param("userId") Long userId);

    long countAdminPage(@Param("scenicId") Long scenicId,
                        @Param("userId") Long userId,
                        @Param("keyword") String keyword,
                        @Param("status") Integer status,
                        @Param("startTime") String startTime,
                        @Param("endTime") String endTime);

    List<Comment> selectAdminPage(@Param("scenicId") Long scenicId,
                                            @Param("userId") Long userId,
                                            @Param("keyword") String keyword,
                                            @Param("status") Integer status,
                                            @Param("startTime") String startTime,
                                            @Param("endTime") String endTime,
                                            @Param("offset") int offset,
                                            @Param("size") int size);

    Comment findByIdForAdmin(@Param("id") Long id);

    int updateAdmin(Comment comment);

    long countByUserIdForAdmin(@Param("userId") Long userId);

    List<Comment> selectByUserIdForAdmin(@Param("userId") Long userId,
                                                   @Param("offset") int offset,
                                                   @Param("size") int size);
}
