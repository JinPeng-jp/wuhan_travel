package com.travel.service.mapper;

import com.travel.service.entity.Checkin;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface CheckinMapper {
    int insert(Checkin checkin);
    
    List<Checkin> findByUserId(@Param("userId") Long userId);
    
    boolean existsToday(@Param("userId") Long userId, @Param("scenicId") Long scenicId);
}
