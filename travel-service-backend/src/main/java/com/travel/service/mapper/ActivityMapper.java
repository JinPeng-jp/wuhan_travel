package com.travel.service.mapper;

import com.travel.service.entity.Activity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface ActivityMapper {

    Activity findById(@Param("id") Long id);

    Activity findByIdForAdmin(@Param("id") Long id);

    /** 上架活动：用于按自然月展开「每周几」或兼容旧 event_date */
    List<Activity> findListedForCalendar();

    long countPageAdmin(@Param("keyword") String keyword,
                        @Param("status") Integer status,
                        @Param("eventDateFrom") String eventDateFrom,
                        @Param("eventDateTo") String eventDateTo);

    List<Activity> selectPageAdmin(@Param("keyword") String keyword,
                                   @Param("status") Integer status,
                                   @Param("eventDateFrom") String eventDateFrom,
                                   @Param("eventDateTo") String eventDateTo,
                                   @Param("offset") int offset,
                                   @Param("size") int size);

    List<Activity> searchForAi(@Param("keyword") String keyword,
                               @Param("limit") int limit);

    int insert(Activity row);

    int updateById(Activity row);
}
