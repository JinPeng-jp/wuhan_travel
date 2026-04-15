package com.travel.service.mapper;

import com.travel.service.entity.Feedback;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface FeedbackMapper {
    int insert(Feedback feedback);

    Feedback findById(@Param("id") Long id);

    long countAdminPage(@Param("status") Integer status,
                        @Param("keyword") String keyword,
                        @Param("startTime") String startTime,
                        @Param("endTime") String endTime);

    List<Feedback> selectAdminPage(@Param("status") Integer status,
                                   @Param("keyword") String keyword,
                                   @Param("startTime") String startTime,
                                   @Param("endTime") String endTime,
                                   @Param("offset") int offset,
                                   @Param("size") int size);

    int updateById(Feedback feedback);

    int countByUserId(@Param("userId") Long userId);

    List<Feedback> selectPageByUserId(@Param("userId") long userId,
                                      @Param("offset") int offset,
                                      @Param("size") int size);
}
