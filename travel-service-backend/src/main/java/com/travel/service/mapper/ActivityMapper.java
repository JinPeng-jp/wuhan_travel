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

    List<Activity> findUpcoming(@Param("fromDate") LocalDate fromDate, @Param("limit") int limit);

    List<Activity> findBetweenDates(@Param("fromDate") LocalDate fromDate, @Param("toDate") LocalDate toDate);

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

    int insert(Activity row);

    int updateById(Activity row);
}
